require('dotenv').config();
const { runAutoPost } = require('../index');

// This script only tests the generation and image creation if credentials for those are provided
console.log('--- TEST RUN ---');
console.log('Note: This will attempt to generate content and an image.');
console.log('If LinkedIn credentials are missing, the posting step will fail, but assets will be created.');

runAutoPost().then(() => {
    console.log('Test run completed.');
}).catch(err => {
    console.error('Test run failed:', err);
});
