const http = require('http');

const data = JSON.stringify({
    bloodGroup: "O+",
    pincode: "400001",
    patientName: "User Patient TEST",
    contactPhone: "7050897045",
    contactEmail: "user@example.com",
    hospitalName: "Tech Hospital",
    city: "Mumbai",
    urgency: "Critical"
});

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/request/create',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
        console.log('STATUS:', res.statusCode);
        console.log('BODY:', body);
    });
});

req.on('error', (e) => {
    console.error(`problem with request: ${e.message}`);
});

req.write(data);
req.end();
