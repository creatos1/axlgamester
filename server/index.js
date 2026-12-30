const express = require('express');
const cors = require('cors');
try { process.loadEnvFile(); } catch { /* sin archivo .env */ }

const app = express();
const PORT = process.env.API_PORT || 3333;

app.use(cors());
app.use(express.json());

app.get('/api/youtube/search', async (req, res) => {
  try {
    const { channelId, part, type, order, maxResults } = req.query;
    
    const apiKey = process.env.YOUTUBE_API_KEY;

    if (!apiKey || !channelId) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    const params = new URLSearchParams({ key: apiKey, channelId });
    for (const [name, value] of Object.entries({ part, type, order, maxResults })) {
      if (value) params.set(name, value);
    }
    const youtubeUrl = `https://www.googleapis.com/youtube/v3/search?${params}`;

    console.log('🚀 Calling YouTube API');

    const response = await fetch(youtubeUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Angular-App/1.0'
      }
    });

    if (!response.ok) {
      console.error('❌ YouTube API error:', response.status, response.statusText);
      return res.status(response.status).json({ 
        error: 'YouTube API error', 
        status: response.status,
        statusText: response.statusText 
      });
    }

    const data = await response.json();
    console.log('✅ YouTube API response successful');

    res.status(200).json(data);
  } catch (error) {
    console.error('❌ Internal error:', error);
    res.status(500).json({ 
      error: 'Internal server error'
    });
  }
});

app.post('/api/supabase/upload-url', require('../api/supabase/upload-url'));

app.get('/api/admin/me', require('../api/admin/me'));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'API server is running' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ API server listening on http://0.0.0.0:${PORT}`);
});
