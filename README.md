# Email Scraper API

A simple API to scrape email addresses from websites. This API fetches HTML from a given URL, converts it to markdown, and extracts email addresses using regex patterns.

## Features

- Fetches HTML from any website
- Converts HTML to Markdown
- Extracts email addresses using regex
- Filters out unwanted emails (generic customer service emails, image extensions)
- Returns the first email and all found emails
- Ready for deployment on Render

## Installation

1. Clone or download this repository
2. Install dependencies:
```bash
npm install
```

## Local Development

Run the server locally:
```bash
npm start
```

The API will be available at `http://localhost:3000`

## API Endpoints

### POST /scrape

Scrape emails from a website.

**Request Body:**
```json
{
  "url": "https://example.com"
}
```

**Response:**
```json
{
  "success": true,
  "url": "https://example.com",
  "email": "contact@example.com",
  "allEmails": ["contact@example.com", "info@example.com"],
  "totalEmails": 2
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "service": "email-scraper-api",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### GET /

API information and usage instructions.

## Deployment on Render

1. Push your code to a GitHub repository
2. Go to [Render Dashboard](https://dashboard.render.com)
3. Click "New +" and select "Web Service"
4. Connect your GitHub repository
5. Render will automatically detect the `render.yaml` configuration
6. Deploy!

Alternatively, you can manually configure:
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment:** `Node`

## Example Usage

### Using cURL:
```bash
curl -X POST https://your-api.onrender.com/scrape \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com"}'
```

### Using JavaScript (fetch):
```javascript
const response = await fetch('https://your-api.onrender.com/scrape', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    url: 'https://example.com'
  })
});

const data = await response.json();
console.log(data.email); // First email found
console.log(data.allEmails); // All emails found
```

### Using Python (requests):
```python
import requests

response = requests.post('https://your-api.onrender.com/scrape', json={
    'url': 'https://example.com'
})

data = response.json()
print(data['email'])  # First email found
print(data['allEmails'])  # All emails found
```

## Filtering

The API automatically filters out:
- Generic customer service emails (customercare@, sales@, question@, orders@, shop@, delivery@)
- Email addresses that end with image extensions (.jpg, .jpeg, .png, .webp, .gif, .svg)
- Duplicate email addresses

## Error Handling

The API returns appropriate error messages for:
- Missing URL
- Invalid URL format
- Network errors
- HTTP errors (404, 500, etc.)
- Domain not found

## License

MIT

