const http = require('http');

const testCases = [
  {
    name: '',
    email: 'test@example.com',
    message: 'Test empty name',
    expectedStatus: 400
  },
  {
    name: 'Test User',
    email: '',
    message: 'Test empty email',
    expectedStatus: 400
  },
  {
    name: 'Test User',
    email: 'test@example.com',
    message: '',
    expectedStatus: 400
  },
  {
    name: 'Valid User',
    email: 'valid@example.com',
    message: 'Valid feedback',
    expectedStatus: 201
  }
];

function runTest(testCase) {
  const data = JSON.stringify({
    name: testCase.name,
    email: testCase.email,
    message: testCase.message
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
    console.log(`Test case: ${JSON.stringify(testCase)}`);
    console.log(`Status Code: ${res.statusCode}`);
    if (res.statusCode === testCase.expectedStatus) {
      console.log('Result: PASS');
    } else {
      console.log('Result: FAIL');
    }
    res.on('data', (d) => {
      process.stdout.write(d);
    });
    console.log('\n');
  });

  req.on('error', (error) => {
    console.error(error);
  });

  req.write(data);
  req.end();
}

testCases.forEach(tc => runTest(tc));
