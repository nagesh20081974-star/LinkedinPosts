const { GoogleGenerativeAI } = require('@google/generative-ai');

class ContentGenerator {
    constructor(apiKey) {
        const genAI = new GoogleGenerativeAI(apiKey);
        this.model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    }

    async generatePost(topic) {
        console.log(`Generating content for topic: ${topic}...`);
        const prompt = `
            Create a high-quality, engaging LinkedIn post about ${topic}.
            The post should include:
            1. A catchy hook line.
            2. 3-5 bullet points explaining a key concept, best practice, or technical tip.
            3. A concluding thought or question to encourage engagement.
            4. 5 relevant hashtags including #SoftwareEngineering and #${topic.replace(/\s+/g, '')}.
            
            Also, provide a short "Image Text" (max 100 characters) that summarizes the main tip or concept. This text will be placed on a visual graphic.
            
            Format the output as a JSON object:
            {
                "postText": "the full post content",
                "imageText": "the summary for the image"
            }
        `;

        const result = await this.model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        // Clean the response in case it contains markdown code blocks
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        throw new Error('Failed to parse generated content as JSON');
    }
}

module.exports = ContentGenerator;
