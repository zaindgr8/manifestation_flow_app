const https = require('https');

const BUCKET = "manifestation-e9c6f.appspot.com";
const FILE_CONTENT = Buffer.from('hello world', 'utf8');
const PATH = 'test_upload.txt';

const url = `https://firebasestorage.googleapis.com/v0/b/${BUCKET}/o?name=${encodeURIComponent(PATH)}`;

const req = https.request(url, {
  method: 'POST',
  headers: {
    'Content-Type': 'text/plain',
    'Content-Length': FILE_CONTENT.length
  }
}, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Response:', data);
  });
});

req.write(FILE_CONTENT);
req.end();
