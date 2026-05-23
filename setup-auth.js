require('dotenv').config();
const http = require('http');
const axios = require('axios');
const fs = require('fs-extra');
const path = require('path');
const { exec } = require('child_process');

const PORT = 3456;
const REDIRECT_URI = `http://localhost:${PORT}/callback`;
const SCOPES = 'w_member_social openid profile';
const ENV_PATH = path.join(__dirname, '.env');

// Read from command line args or env
const CLIENT_ID = process.argv[2] || process.env.LINKEDIN_CLIENT_ID;
const CLIENT_SECRET = process.argv[3] || process.env.LINKEDIN_CLIENT_SECRET;

if (!CLIENT_ID || !CLIENT_SECRET) {
    console.error('❌ Usage: node setup-auth.js <CLIENT_ID> <CLIENT_SECRET>');
    console.error('   Example: node setup-auth.js 86abc123 sABC123xyz');
    process.exit(1);
}

console.log('╔══════════════════════════════════════════════════════════════╗');
console.log('║          LinkedIn Auto-Post — OAuth Setup Wizard            ║');
console.log('╚══════════════════════════════════════════════════════════════╝');
console.log('');

// Step 1: Build the authorization URL
const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&scope=${encodeURIComponent(SCOPES)}`;

console.log('📋 IMPORTANT: Make sure your LinkedIn App has this Redirect URL:');
console.log(`   ${REDIRECT_URI}`);
console.log('   (Add it in Auth tab > OAuth 2.0 settings > Authorized redirect URLs)');
console.log('');

// Step 2: Start local server to capture the callback
const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);

    if (url.pathname === '/callback') {
        const code = url.searchParams.get('code');
        const error = url.searchParams.get('error');

        if (error) {
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(`<html><body style="font-family:sans-serif;text-align:center;padding:50px;background:#1a1a2e;color:#fff"><h1>❌ Auth Failed</h1><p>${error}</p></body></html>`);
            console.error(`❌ Authorization failed: ${error}`);
            server.close();
            process.exit(1);
        }

        if (code) {
            console.log('✅ Authorization code received! Exchanging for access token...');

            try {
                // Step 3: Exchange code for access token
                const tokenResponse = await axios.post('https://www.linkedin.com/oauth/v2/accessToken', null, {
                    params: {
                        grant_type: 'authorization_code',
                        code: code,
                        redirect_uri: REDIRECT_URI,
                        client_id: CLIENT_ID,
                        client_secret: CLIENT_SECRET
                    },
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
                });

                const accessToken = tokenResponse.data.access_token;
                const expiresIn = tokenResponse.data.expires_in;
                console.log(`✅ Access Token obtained! Expires in ${Math.round(expiresIn / 86400)} days.`);

                // Step 4: Fetch the user's profile to get the Person URN
                console.log('🔍 Fetching your LinkedIn profile...');
                const profileResponse = await axios.get('https://api.linkedin.com/v2/me', {
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                        'X-Restli-Protocol-Version': '2.0.0'
                    }
                });

                const personId = profileResponse.data.id;
                const personUrn = `urn:li:person:${personId}`;
                const firstName = profileResponse.data.localizedFirstName;
                const lastName = profileResponse.data.localizedLastName;
                console.log(`✅ LinkedIn Profile: ${firstName} ${lastName}`);
                console.log(`✅ Person URN: ${personUrn}`);

                // Step 5: Write the .env file
                const envContent = `# LinkedIn API Credentials (Auto-generated on ${new Date().toISOString()})
LINKEDIN_ACCESS_TOKEN=${accessToken}
LINKEDIN_PERSON_URN=${personUrn}
LINKEDIN_CLIENT_ID=${CLIENT_ID}
LINKEDIN_CLIENT_SECRET=${CLIENT_SECRET}

# Google Gemini API Key (ADD YOUR KEY HERE)
GOOGLE_GEMINI_API_KEY=${process.env.GOOGLE_GEMINI_API_KEY || 'YOUR_GEMINI_API_KEY_HERE'}

# Post Schedule (Hours)
POST_INTERVAL_HOURS=6
`;
                await fs.writeFile(ENV_PATH, envContent);
                console.log(`✅ .env file written to ${ENV_PATH}`);

                // Success page
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(`
                    <html>
                    <body style="font-family:'Segoe UI',sans-serif;text-align:center;padding:60px;background:linear-gradient(135deg,#1a1a2e,#16213e);color:#fff;min-height:100vh;margin:0">
                        <div style="max-width:500px;margin:0 auto;background:rgba(255,255,255,0.05);border-radius:20px;padding:40px;border:1px solid rgba(255,255,255,0.1)">
                            <h1 style="color:#4ade80;font-size:48px;margin-bottom:10px">✅</h1>
                            <h2 style="color:#fff;margin-bottom:20px">LinkedIn Connected!</h2>
                            <p style="color:#94a3b8">Welcome, <strong style="color:#60a5fa">${firstName} ${lastName}</strong></p>
                            <hr style="border-color:rgba(255,255,255,0.1);margin:20px 0">
                            <p style="color:#94a3b8;font-size:14px">URN: <code style="color:#f59e0b">${personUrn}</code></p>
                            <p style="color:#94a3b8;font-size:14px">Token expires in ${Math.round(expiresIn / 86400)} days</p>
                            <hr style="border-color:rgba(255,255,255,0.1);margin:20px 0">
                            <p style="color:#4ade80">You can close this tab and return to your terminal.</p>
                        </div>
                    </body>
                    </html>
                `);

                console.log('');
                console.log('╔══════════════════════════════════════════════════════════════╗');
                console.log('║                    🎉 SETUP COMPLETE! 🎉                    ║');
                console.log('╠══════════════════════════════════════════════════════════════╣');
                console.log(`║  Name:  ${(firstName + ' ' + lastName).padEnd(49)}║`);
                console.log(`║  URN:   ${personUrn.padEnd(49)}║`);
                console.log(`║  Token: ${'*'.repeat(20) + '... (saved to .env)'.padEnd(29)}║`);
                console.log('╠══════════════════════════════════════════════════════════════╣');
                console.log('║  Next: Add GOOGLE_GEMINI_API_KEY to .env, then npm start    ║');
                console.log('╚══════════════════════════════════════════════════════════════╝');

            } catch (tokenError) {
                console.error('❌ Token exchange failed:', tokenError.response ? tokenError.response.data : tokenError.message);
                res.writeHead(500, { 'Content-Type': 'text/html' });
                res.end(`<html><body style="font-family:sans-serif;text-align:center;padding:50px;background:#1a1a2e;color:#fff"><h1>❌ Token Error</h1><pre style="color:#f87171">${JSON.stringify(tokenError.response?.data || tokenError.message, null, 2)}</pre></body></html>`);
            }

            setTimeout(() => { server.close(); process.exit(0); }, 2000);
        }
    } else {
        res.writeHead(302, { 'Location': authUrl });
        res.end();
    }
});

server.listen(PORT, () => {
    console.log(`🌐 Opening LinkedIn authorization in your browser...`);
    console.log('');

    // Open the auth URL in the default browser
    const openCmd = process.platform === 'win32' ? 'start' :
                    process.platform === 'darwin' ? 'open' : 'xdg-open';
    exec(`${openCmd} "${authUrl}"`);

    console.log('⏳ Waiting for authorization...');
    console.log('   (If the browser didn\'t open, go to this URL manually:)');
    console.log(`   ${authUrl}`);
    console.log('');
});
