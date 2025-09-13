const http = require('http');

const data = JSON.stringify({
  name: 'Test User',
  email: 'test@example.com',
  message: 'This is a test feedback.'
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/feedback',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);

  res.on('data', (d) => {
    process.stdout.write(d);
  });
});

req.on('error', (error) => {
  console.error(error);
});

req.write(data);
req.end();
