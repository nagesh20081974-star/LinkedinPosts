require('dotenv').config();
const axios = require('axios');

async function getMe() {
    const token = process.env.LINKEDIN_ACCESS_TOKEN;
    if (!token) {
        console.error('Error: LINKEDIN_ACCESS_TOKEN not found in .env');
        return;
    }

    try {
        console.log('Fetching LinkedIn Profile...');
        const response = await axios.get('https://api.linkedin.com/v2/me', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'X-Restli-Protocol-Version': '2.0.0'
            }
        });

        const id = response.data.id;
        const urn = `urn:li:person:${id}`;
        console.log('--- SUCCESS ---');
        console.log(`Your Name: ${response.data.localizedFirstName} ${response.data.localizedLastName}`);
        console.log(`Your Member URN: ${urn}`);
        console.log('Copy this URN into your .env file as LINKEDIN_PERSON_URN');
    } catch (error) {
        console.error('Failed to fetch profile:', error.response ? error.response.data : error.message);
    }
}

getMe();
