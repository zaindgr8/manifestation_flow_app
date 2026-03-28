const https = require('https');

const BUCKET = "manifestation-e9c6f.appspot.com";
const FILE_CONTENT = Buffer.from('gcs v1 test', 'utf8');
const PATH = 'test_gcs.txt';

const url = `https://storage.googleapis.com/upload/storage/v1/b/${BUCKET}/o?uploadType=media&name=${encodeURIComponent(PATH)}`;

console.log(`Testing GCS v1: ${url}`);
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
    console.log(`Status: ${res.statusCode}`);
    console.log('Response:', data);
  });
});

req.write(FILE_CONTENT);
req.end();
