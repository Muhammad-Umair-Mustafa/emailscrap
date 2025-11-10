const express = require('express');
const axios = require('axios');
const TurndownService = require('turndown');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Turndown service for HTML to Markdown conversion
const turndownService = new TurndownService();

// Email extraction and filtering function
function extractEmails(html) {
  // Regex to extract email addresses
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/gi;

  let emails = html.match(emailRegex) || [];

  // Define unwanted prefixes and image-like extensions
  const unwantedPrefixes = ['customercare@', 'sales@', 'question@', 'orders@', 'shop@', 'delivery@'];
  const unwantedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'];

  // Filter out unwanted emails
  emails = emails.filter(email => {
    const lower = email.toLowerCase();

    // Remove based on prefix
    const hasBadPrefix = unwantedPrefixes.some(prefix => lower.startsWith(prefix));

    // Remove if domain contains image-like extensions
    const hasImageLikeEnding = unwantedExtensions.some(ext => lower.endsWith(ext));

    return !hasBadPrefix && !hasImageLikeEnding;
  });

  // Remove duplicates
  emails = [...new Set(emails)];

  return emails;
}

// Main API endpoint
app.post('/scrape', async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({
        error: 'URL is required',
        message: 'Please provide a URL in the request body: { "url": "https://example.com" }'
      });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch (error) {
      return res.status(400).json({
        error: 'Invalid URL format',
        message: 'Please provide a valid URL'
      });
    }

    // Fetch HTML from the website
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      timeout: 10000, // 10 second timeout
      maxRedirects: 5
    });

    const html = response.data;

    // Convert HTML to Markdown
    const markdown = turndownService.turndown(html);

    // Extract emails from HTML (searching in both HTML and markdown)
    const htmlEmails = extractEmails(html);
    const markdownEmails = extractEmails(markdown);

    // Combine and deduplicate
    const allEmails = [...new Set([...htmlEmails, ...markdownEmails])];

    // Return response
    res.json({
      success: true,
      url: url,
      email: allEmails[0] || null,
      allEmails: allEmails,
      totalEmails: allEmails.length
    });

  } catch (error) {
    console.error('Error scraping website:', error.message);

    if (error.response) {
      return res.status(error.response.status).json({
        error: 'Failed to fetch website',
        message: `HTTP ${error.response.status}: ${error.response.statusText}`
      });
    } else if (error.request) {
      return res.status(500).json({
        error: 'Network error',
        message: 'Failed to connect to the website. Please check if the URL is accessible.'
      });
    } else if (error.code === 'ENOTFOUND') {
      return res.status(400).json({
        error: 'Domain not found',
        message: 'The domain name could not be resolved.'
      });
    } else {
      return res.status(500).json({
        error: 'Internal server error',
        message: error.message
      });
    }
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'email-scraper-api',
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    service: 'Email Scraper API',
    version: '1.0.0',
    endpoints: {
      'POST /scrape': 'Scrape emails from a website',
      'GET /health': 'Health check endpoint'
    },
    usage: {
      method: 'POST',
      url: '/scrape',
      body: {
        url: 'https://example.com'
      }
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Email Scraper API is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

