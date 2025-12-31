const http = require('http');
const fs = require('fs');

const server = http.createServer((req, res) => {
    // 1. Handle CORS (Allow your website to talk to this server)
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // 2. Handle the "Pre-check" from the browser
    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    // 3. Handle the actual Form Submission
    if (req.url === '/submit-contact' && req.method === 'POST') {
        let body = '';
        
        // Collect the data chunks
        req.on('data', chunk => {
            body += chunk.toString();
        });

        // Once data is fully received
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const logEntry = `Name: ${data.name} | Email: ${data.email} | Message: ${data.message}\n-------------------------\n`;

                // Save to file
                fs.appendFile('messages.txt', logEntry, (err) => {
                    if (err) {
                        console.error("File write error:", err);
                        res.writeHead(500, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ status: 'error', message: 'Failed to save' }));
                    } else {
                        console.log('New message saved!');
                        res.writeHead(200, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ status: 'success', message: 'Message saved' }));
                    }
                });
            } catch (e) {
                res.writeHead(400);
                res.end(JSON.stringify({ status: 'error', message: 'Invalid JSON' }));
            }
        });
    } else {
        // If the URL is wrong
        res.writeHead(404);
        res.end('Not Found');
    }
});

// Start the server
server.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});