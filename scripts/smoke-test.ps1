param(
  [string]$BaseUrl = 'http://localhost:3000',
  [string]$OriginalUrl = 'https://google.com',
  [int]$RateLimitBurst = 12
)

$ErrorActionPreference = 'Stop'

function Write-Pass($msg) {
  Write-Host "[PASS] $msg" -ForegroundColor Green
}

function Write-Fail($msg) {
  Write-Host "[FAIL] $msg" -ForegroundColor Red
}

function Invoke-JsonPost($url, $payload) {
  $json = $payload | ConvertTo-Json -Depth 8
  return Invoke-RestMethod -Method Post -Uri $url -Body $json -ContentType 'application/json'
}

function Get-StatusCode {
  param(
    [Parameter(Mandatory = $true)][scriptblock]$Script
  )

  try {
    & $Script | Out-Null
    return 200
  }
  catch {
    if ($_.Exception.Response -and $_.Exception.Response.StatusCode) {
      return [int]$_.Exception.Response.StatusCode
    }
    throw
  }
}

function Get-RedirectStatusCode {
  param(
    [Parameter(Mandatory = $true)][string]$Url
  )

  $request = [System.Net.HttpWebRequest]::Create($Url)
  $request.Method = 'GET'
  $request.AllowAutoRedirect = $false

  try {
    $response = $request.GetResponse()
    return [int]$response.StatusCode
  }
  catch [System.Net.WebException] {
    if ($_.Exception.Response -and $_.Exception.Response.StatusCode) {
      return [int]$_.Exception.Response.StatusCode
    }
    throw
  }
}

Write-Host "Running smoke test against $BaseUrl" -ForegroundColor Cyan

# 1) Health check
try {
  $health = Invoke-RestMethod -Method Get -Uri "$BaseUrl/health"
  if ($health.status -eq 'ok') {
    Write-Pass 'Health endpoint reachable'
  }
  else {
    Write-Fail 'Health endpoint returned unexpected payload'
    exit 1
  }
}
catch {
  Write-Fail "Cannot reach server at $BaseUrl. Start server first."
  throw
}

# 2) Create short URL
$shorten = Invoke-JsonPost "$BaseUrl/shorten" @{ originalUrl = $OriginalUrl }
if (-not $shorten.code -or -not $shorten.shortUrl) {
  Write-Fail 'Shorten response missing code/shortUrl'
  exit 1
}
$code = $shorten.code
Write-Pass "Shorten succeeded with code: $code"

# 3) Redirect check (expect 3xx)
$redirectStatus = Get-RedirectStatusCode -Url "$BaseUrl/$code"
if ($redirectStatus -in 301, 302, 307, 308) {
  Write-Pass "Redirect returned $redirectStatus"
}
else {
  Write-Fail "Expected 3xx redirect, got $redirectStatus"
  exit 1
}

# 4) Stats check
$stats = Invoke-RestMethod -Method Get -Uri "$BaseUrl/stats/$code"
if ($stats.totalClicks -ge 1 -and $stats.timeSeries -ne $null) {
  Write-Pass "Stats endpoint working (totalClicks=$($stats.totalClicks))"
}
else {
  Write-Fail 'Stats endpoint payload incomplete'
  exit 1
}

# 5) Rate limit check
$tooMany = 0
for ($i = 1; $i -le $RateLimitBurst; $i++) {
  $status = Get-StatusCode {
    Invoke-WebRequest -Method Post -Uri "$BaseUrl/shorten" -Body '{"originalUrl":"https://example.com"}' -ContentType 'application/json' -UseBasicParsing | Out-Null
  }
  if ($status -eq 429) {
    $tooMany++
  }
}

if ($tooMany -ge 1) {
  Write-Pass "Rate limiter triggered (429 count=$tooMany in $RateLimitBurst burst requests)"
}
else {
  Write-Fail 'Rate limiter did not trigger in burst test'
  exit 1
}

Write-Host ''
Write-Host 'Smoke test completed successfully.' -ForegroundColor Cyan
Write-Host 'Verified: shorten, redirect, stats, and rate limiting.' -ForegroundColor Cyan
