const axios = require('axios');
const fs = require('fs-extra');
const path = require('path');

class LinkedInClient {
    constructor(accessToken, personUrn) {
        this.accessToken = accessToken;
        this.personUrn = personUrn;
        this.baseUrl = 'https://api.linkedin.com/v2';
        this.headers = {
            'Authorization': `Bearer ${this.accessToken}`,
            'X-Restli-Protocol-Version': '2.0.0',
            'Content-Type': 'application/json'
        };
    }

    async registerUpload() {
        console.log('Registering upload...');
        const url = `${this.baseUrl}/assets?action=registerUpload`;
        const body = {
            registerUploadRequest: {
                recipes: ["urn:li:digitalmediaRecipe:feedshare-image"],
                owner: this.personUrn,
                supportedUploadMechanism: ["SYNCHRONOUS_UPLOAD"]
            }
        };

        const response = await axios.post(url, body, { headers: this.headers });
        return response.data.value;
    }

    async uploadImage(uploadUrl, imagePath) {
        console.log(`Uploading image from ${imagePath}...`);
        const imageBuffer = await fs.readFile(imagePath);
        
        await axios.put(uploadUrl, imageBuffer, {
            headers: {
                'Authorization': `Bearer ${this.accessToken}`,
                'Content-Type': 'application/octet-stream'
            }
        });
        console.log('Image uploaded successfully.');
    }

    async createPost(text, assetUrn) {
        console.log('Creating UGC post...');
        const url = `${this.baseUrl}/ugcPosts`;
        const body = {
            author: this.personUrn,
            lifecycleState: "PUBLISHED",
            specificContent: {
                "com.linkedin.ugc.ShareContent": {
                    shareCommentary: { text },
                    shareMediaCategory: "IMAGE",
                    media: [{
                        status: "READY",
                        description: { text: "Generated Technical Insight" },
                        media: assetUrn,
                        title: { text: "Technical Spotlight" }
                    }]
                }
            },
            visibility: {
                "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"
            }
        };

        const response = await axios.post(url, body, { headers: this.headers });
        return response.data;
    }

    async postWithImage(text, imagePath) {
        try {
            const uploadData = await this.registerUpload();
            const uploadUrl = uploadData.uploadMechanism["com.linkedin.ads.common.networks.ajs.SynchronousUploadMechanism"].uploadUrl;
            const assetUrn = uploadData.asset;

            await this.uploadImage(uploadUrl, imagePath);
            const postResult = await this.createPost(text, assetUrn);
            
            return postResult;
        } catch (error) {
            console.error('LinkedIn Posting Error:', error.response ? error.response.data : error.message);
            throw error;
        }
    }
}

module.exports = LinkedInClient;
