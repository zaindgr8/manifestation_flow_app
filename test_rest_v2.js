const https = require('https');

const BUCKETS = [
  "manifestation-e9c6f.firebasestorage.app",
  "manifestation-e9c6f.appspot.com",
  "manifestation-e9c6f"
];

const FILE_CONTENT = Buffer.from('test success', 'utf8');

async function checkBucket(bucket) {
  return new Promise((resolve) => {
    const path = 'test_rest.txt';
    const url = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o?name=${encodeURIComponent(path)}&uploadType=media`;
    
    console.log(`Testing: ${url}`);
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
        console.log(`Bucket: ${bucket} -> Status: ${res.statusCode}`);
        if (res.statusCode < 400) {
           console.log("SUCCESS!");
        } else {
           console.log("Error:", data);
        }
        resolve();
      });
    });
    req.on('error', (e) => {
      console.log(`Bucket: ${bucket} -> Net Error: ${e.message}`);
      resolve();
    });
    req.write(FILE_CONTENT);
    req.end();
  });
}

(async () => {
  for (const b of BUCKETS) {
    await checkBucket(b);
  }
})();
