require('dotenv').config();
const cron = require('node-cron');
const path = require('path');
const fs = require('fs-extra');
const ContentGenerator = require('./contentGenerator');
const ImageGenerator = require('./imageGenerator');
const LinkedInClient = require('./linkedinClient');

const TOPICS = [
    '.NET Core', 'ASP.NET MVC', 'Web API', 'ReactJS', 'Angular', 
    'TypeScript', 'Nodejs', 'SQL Server', 'PostgreSQL', 
    'Azure', 'AWS', 'Software Architecture', 'Data Analysis'
];

async function runAutoPost() {
    console.log(`[${new Date().toISOString()}] Starting AutoPost Task...`);
    
    // Check for credentials
    if (!process.env.LINKEDIN_ACCESS_TOKEN || !process.env.LINKEDIN_PERSON_URN || !process.env.GOOGLE_GEMINI_API_KEY) {
        console.error('Missing required environment variables. Please check .env file.');
        return;
    }

    const contentGen = new ContentGenerator(process.env.GOOGLE_GEMINI_API_KEY);
    const imageGen = new ImageGenerator();
    const linkedin = new LinkedInClient(process.env.LINKEDIN_ACCESS_TOKEN, process.env.LINKEDIN_PERSON_URN);

    try {
        // 1. Pick a random topic
        const topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
        console.log(`Selected Topic: ${topic}`);

        // 2. Generate Content
        const content = await contentGen.generatePost(topic);
        console.log('Content generated successfully.');

        // 3. Generate Image
        const imagePath = path.join(__dirname, 'assets', `post_${Date.now()}.png`);
        await imageGen.generateImage(content.imageText, topic, imagePath);

        // 4. Post to LinkedIn
        const result = await linkedin.postWithImage(content.postText, imagePath);
        console.log('SUCCESS! Post created:', result.id || 'ID not returned');

        // 5. Cleanup (optional)
        // await fs.remove(imagePath);

    } catch (error) {
        console.error('CRITICAL ERROR in AutoPost:', error.message);
        // Log to file
        await fs.appendFile(path.join(__dirname, 'logs', 'error.log'), `[${new Date().toISOString()}] ${error.stack}\n`);
    }
}

// Schedule the task every 6 hours
const intervalHours = process.env.POST_INTERVAL_HOURS || 6;
cron.schedule(`0 */${intervalHours} * * *`, () => {
    runAutoPost();
});

console.log(`LinkedIn AutoPost System initialized. Scheduled for every ${intervalHours} hours.`);
console.log('Run manually with: node -e "require(\'./index.js\').runAutoPost()"');

// Export for manual triggering
module.exports = { runAutoPost };
