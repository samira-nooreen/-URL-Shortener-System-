const healthBadge = document.getElementById('healthBadge');
const shortenForm = document.getElementById('shortenForm');
const statsForm = document.getElementById('statsForm');
const shortenResult = document.getElementById('shortenResult');
const statsJson = document.getElementById('statsJson');
const totalClicks = document.getElementById('totalClicks');
const uniqueClicks = document.getElementById('uniqueClicks');
const statsCodeInput = document.getElementById('statsCode');

function normalizeUrl(input) {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

async function pingHealth() {
  try {
    const res = await fetch('/health');
    const data = await res.json();
    if (!res.ok) throw new Error('Health endpoint failed');
    healthBadge.textContent = `API healthy | cache size ${data.cache.size}`;
    healthBadge.classList.add('ok');
  } catch (_err) {
    healthBadge.textContent = 'API unavailable';
    healthBadge.classList.add('bad');
  }
}

shortenForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  shortenResult.textContent = 'Creating short URL...';

  const originalUrlInput = document.getElementById('originalUrl');
  const normalizedOriginalUrl = normalizeUrl(originalUrlInput.value);

  if (!normalizedOriginalUrl) {
    shortenResult.textContent = 'Please enter a URL.';
    return;
  }

  const payload = {
    originalUrl: normalizedOriginalUrl,
  };

  originalUrlInput.value = normalizedOriginalUrl;

  const customAlias = document.getElementById('customAlias').value.trim();
  const expiryDays = document.getElementById('expiryDays').value.trim();
  if (customAlias) payload.customAlias = customAlias;
  if (expiryDays) payload.expiryDays = Number(expiryDays);

  try {
    const res = await fetch('/shorten', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.message || 'Failed to shorten URL');

    const link = data.shortUrl;
    shortenResult.innerHTML = `Created: <a href="${link}" target="_blank" rel="noreferrer">${link}</a>`;
    statsCodeInput.value = data.code;
  } catch (err) {
    if (String(err.message).toLowerCase().includes('rate limit')) {
      shortenResult.textContent = 'Rate limit reached. Wait 1 minute and try again.';
      return;
    }
    shortenResult.textContent = err.message;
  }
});

statsForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = statsCodeInput.value.trim();
  if (!code) return;

  statsJson.textContent = 'Loading stats...';

  try {
    const res = await fetch(`/stats/${encodeURIComponent(code)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch stats');

    totalClicks.textContent = data.totalClicks;
    uniqueClicks.textContent = data.uniqueClicks;
    statsJson.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    totalClicks.textContent = '-';
    uniqueClicks.textContent = '-';
    statsJson.textContent = err.message;
  }
});

pingHealth();
