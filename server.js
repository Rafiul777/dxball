const express = require('express');
const app = express();
const port = 3000;

app.use(express.static('public'));

// NOTE: Using manual body parsing for the /shorten endpoint.
// The standard `app.use(express.json())` middleware causes a crash
// in this environment due to a problem with the 'iconv-lite' dependency.
// This manual implementation is a workaround for this specific environment issue.

const urlDatabase = {};

function generateShortCode() {
    let shortCode;
    do {
        shortCode = Math.random().toString(36).substring(2, 8);
    } while (urlDatabase[shortCode]);
    return shortCode;
}

app.post('/shorten', (req, res) => {
    let body = '';
    req.on('data', chunk => {
        body += chunk.toString();
    });
    req.on('end', () => {
        try {
            const data = JSON.parse(body);
            const longUrl = data.longUrl;

            if (!longUrl) {
                return res.status(400).json({ error: 'longUrl is required' });
            }

            const shortCode = generateShortCode();
            urlDatabase[shortCode] = longUrl;

            const shortUrl = `${req.protocol}://${req.get('host')}/${shortCode}`;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ shortUrl }));

        } catch (e) {
            res.status(400).json({ error: 'Invalid JSON' });
        }
    });
});

app.get('/:shortCode', (req, res) => {
    const shortCode = req.params.shortCode;
    const longUrl = urlDatabase[shortCode];

    if (longUrl) {
        res.redirect(longUrl);
    } else {
        res.status(404).send('Short URL not found');
    }
});

app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
});
