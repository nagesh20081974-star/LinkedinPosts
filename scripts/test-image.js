const ImageGenerator = require('../imageGenerator');
const path = require('path');

async function testImageGeneration() {
    const imageGen = new ImageGenerator();
    const topics = ['.NET Core', 'ReactJS', 'Azure', 'SQL Server', 'Software Architecture'];
    
    for (const topic of topics) {
        const outputPath = path.join(__dirname, '..', 'assets', `test_${topic.replace(/[^a-zA-Z]/g, '_')}.png`);
        await imageGen.generateImage(
            `Master ${topic} with these pro tips for better performance`,
            topic,
            outputPath
        );
    }
    console.log('\n✅ All test images generated successfully in /assets/ folder!');
}

testImageGeneration().catch(console.error);
