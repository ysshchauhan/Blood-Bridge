const https = require('https');
const fast2sms_api_key = process.env.FAST2SMS_API_KEY;

/**
 * Send an SMS via Fast2SMS (Indian SMS Gateway).
 * Falls back to console logging if API Key is not configured.
 */
exports.sendSMS = async (to, body) => {
    // Fast2SMS expects 10-digit numbers without +91
    let cleanNumber = to.replace(/\D/g, "");
    if (cleanNumber.startsWith("91") && cleanNumber.length === 12) {
        cleanNumber = cleanNumber.substring(2);
    }

    if (fast2sms_api_key && !fast2sms_api_key.includes('your_api_key')) {
        return new Promise((resolve) => {
            const data = JSON.stringify({
                route: "q",
                message: body,
                language: "english",
                numbers: cleanNumber
            });

            const options = {
                hostname: 'www.fast2sms.com',
                port: 443,
                path: '/dev/bulkV2',
                method: 'POST',
                headers: {
                    'authorization': fast2sms_api_key,
                    'Content-Type': 'application/json',
                    'Content-Length': data.length
                }
            };

            const req = https.request(options, (res) => {
                let chunks = [];
                res.on('data', (d) => chunks.push(d));
                res.on('end', () => {
                    const result = JSON.parse(Buffer.concat(chunks).toString());
                    if (result.return) {
                        console.log(`[Fast2SMS SENT] Request ID: ${result.request_id} to ${cleanNumber}`);
                        resolve(result);
                    } else {
                        console.error(`[Fast2SMS ERROR] API Failure: ${result.message}`);
                        logSimulatedSMS(cleanNumber, body);
                        resolve(null);
                    }
                });
            });

            req.on('error', (error) => {
                console.error(`[Fast2SMS ERROR] Request Failed: ${error.message}`);
                logSimulatedSMS(cleanNumber, body);
                resolve(null);
            });

            req.write(data);
            req.end();
        });
    } else {
        logSimulatedSMS(cleanNumber, body);
    }
};

function logSimulatedSMS(to, body) {
    console.log(`\n================ SIMULATED SMS (FAST2SMS NOT CONFIGURED) ================\n[To: ${to}]\n${body}\n========================================================================\n`);
}
