# Postman Test Checklist

## 1) Create short URL

- Method: `POST`
- URL: `http://localhost:3000/shorten`
- Body:

```json
{
  "originalUrl": "https://amazon.com/xyz",
  "customAlias": "amazon-deal",
  "expiryDays": 7
}
```

- Expected: `201 Created` with `shortUrl`

## 2) Redirect

- Method: `GET`
- URL: `http://localhost:3000/amazon-deal`
- Expected: Redirect to original URL

## 3) Stats

- Method: `GET`
- URL: `http://localhost:3000/stats/amazon-deal`
- Expected: `200` with total clicks, unique clicks, timeseries, top urls, devices

## 4) Rate limit

- Call any endpoint >10 times within one minute from same IP
- Expected: `429 Too Many Requests`

## 5) Expired link

- Create URL with `expiryDays: 1`, then force expiry in DB for testing
- Expected for redirect: `410 Gone`

## 6) QR code endpoint

- Method: `GET`
- URL: `http://localhost:3000/qr/amazon-deal`
- Expected: base64 QR image data URL
