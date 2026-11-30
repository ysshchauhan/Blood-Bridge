const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

async function trigger() {
    const res = await fetch('http://localhost:5000/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            bloodGroup: 'A+',
            pincode: '522414',
            patientName: 'Test Patient SMS',
            contactPhone: '7050897045',
            contactEmail: 'test@example.com',
            hospitalName: 'Apollo City Hospital',
            city: 'Guntur',
            urgency: 'Critical'
        })
    });
    const data = await res.json();
    console.log("RESPONSE:", data);
}
trigger().catch(console.error);
