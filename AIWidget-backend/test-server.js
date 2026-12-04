require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3048;

// Enable CORS so the frontend dashboard on port 8081 can request backend services
app.use(cors());



// Parse JSON and URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Polregio KB PDF files statically
app.use('/polregio_kb_pdf', express.static(path.join(__dirname, '../polregio_kb_pdf')));

// Load and execute the AIWN route bindings
require('./AIWNServer')(app, 5555);

// Load SSL Certificate and Key
const https = require('https');
const fs = require('fs');

const sslOptions = {
  key: fs.readFileSync(path.join(__dirname, 'cert', 'travegeo.key')),
  cert: fs.readFileSync(path.join(__dirname, 'cert', 'travegeo.crt'))
};

// Start the HTTPS server
const server = https.createServer(sslOptions, app);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`==================================================`);
  console.log(` AIWidgetNext HTTPS Backend listening on port ${PORT}`);
  console.log(` Sandbox test URL: https://travegeo.com:3048/aiwn?message=test`);
  console.log(`==================================================`);
});

module.exports = app;

