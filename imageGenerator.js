const sharp = require('sharp');
const fs = require('fs-extra');
const path = require('path');

class ImageGenerator {
    constructor() {
        this.width = 1200;
        this.height = 630;
    }

    _escapeXml(text) {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }

    _wrapText(text, maxCharsPerLine = 30) {
        const words = text.split(' ');
        const lines = [];
        let currentLine = '';

        for (const word of words) {
            if ((currentLine + ' ' + word).trim().length > maxCharsPerLine) {
                if (currentLine) lines.push(currentLine.trim());
                currentLine = word;
            } else {
                currentLine = currentLine ? currentLine + ' ' + word : word;
            }
        }
        if (currentLine) lines.push(currentLine.trim());
        return lines;
    }

    _getTopicColor(topic) {
        const colors = {
            '.NET Core': { primary: '#512BD4', secondary: '#9B4DCA', accent: '#D4A5FF' },
            'ASP.NET MVC': { primary: '#512BD4', secondary: '#7B3FF2', accent: '#C9A5FF' },
            'Web API': { primary: '#0078D4', secondary: '#2B88D8', accent: '#A5D5FF' },
            'ReactJS': { primary: '#0D6EFD', secondary: '#61DAFB', accent: '#B5E8FF' },
            'Angular': { primary: '#C3002F', secondary: '#DD0031', accent: '#FF6B8A' },
            'TypeScript': { primary: '#3178C6', secondary: '#235A97', accent: '#7ABAFF' },
            'Nodejs': { primary: '#026E00', secondary: '#339933', accent: '#68D391' },
            'SQL Server': { primary: '#CC2927', secondary: '#E8453E', accent: '#FF9A98' },
            'PostgreSQL': { primary: '#336791', secondary: '#4A7FB5', accent: '#7DB8E0' },
            'Azure': { primary: '#0078D4', secondary: '#00BCF2', accent: '#7AD3FF' },
            'AWS': { primary: '#FF9900', secondary: '#FFBB33', accent: '#FFE0A5' },
            'Software Architecture': { primary: '#6C5CE7', secondary: '#A29BFE', accent: '#D5CFFF' },
            'Data Analysis': { primary: '#00B894', secondary: '#55EFC4', accent: '#A5FFE0' },
        };
        return colors[topic] || { primary: '#1e3a8a', secondary: '#3b82f6', accent: '#93c5fd' };
    }

    _getTopicIcon(topic) {
        const icons = {
            '.NET Core': '⚡', 'ASP.NET MVC': '🏗️', 'Web API': '🔗',
            'ReactJS': '⚛️', 'Angular': '🅰️', 'TypeScript': '📘',
            'Nodejs': '🟢', 'SQL Server': '🗄️', 'PostgreSQL': '🐘',
            'Azure': '☁️', 'AWS': '🌐', 'Software Architecture': '🏛️',
            'Data Analysis': '📊',
        };
        return icons[topic] || '💡';
    }

    async generateImage(text, topic, outputPath) {
        console.log(`Generating image for "${topic}"...`);
        const { primary, secondary, accent } = this._getTopicColor(topic);
        const icon = this._getTopicIcon(topic);
        const lines = this._wrapText(text, 32);
        const escapedTopic = this._escapeXml(topic.toUpperCase());

        // Build text lines SVG
        const textStartY = 280;
        const lineHeight = 60;
        const textLinesSvg = lines.map((line, i) =>
            `<text x="80" y="${textStartY + i * lineHeight}" font-family="Segoe UI, Arial, sans-serif" font-size="46" font-weight="700" fill="white">${this._escapeXml(line)}</text>`
        ).join('\n');

        const svg = `
        <svg width="${this.width}" height="${this.height}" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:${primary};stop-opacity:1" />
                    <stop offset="100%" style="stop-color:#0f0a2e;stop-opacity:1" />
                </linearGradient>
                <linearGradient id="glow" cx="80%" cy="20%" r="40%" fx="80%" fy="20%">
                    <stop offset="0%" style="stop-color:${secondary};stop-opacity:0.3" />
                    <stop offset="100%" style="stop-color:${secondary};stop-opacity:0" />
                </linearGradient>
                <linearGradient id="stripe" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" style="stop-color:${secondary};stop-opacity:1" />
                    <stop offset="100%" style="stop-color:${accent};stop-opacity:1" />
                </linearGradient>
            </defs>

            <!-- Background -->
            <rect width="${this.width}" height="${this.height}" fill="url(#bg)" rx="0" />

            <!-- Decorative circles -->
            <circle cx="1050" cy="120" r="250" fill="${secondary}" opacity="0.07" />
            <circle cx="1100" cy="500" r="150" fill="${accent}" opacity="0.05" />
            <circle cx="100" cy="600" r="180" fill="${secondary}" opacity="0.04" />

            <!-- Grid dots pattern -->
            ${Array.from({length: 8}, (_, r) => 
                Array.from({length: 12}, (_, c) => 
                    `<circle cx="${900 + c * 30}" cy="${50 + r * 30}" r="1.5" fill="${accent}" opacity="0.15" />`
                ).join('')
            ).join('')}

            <!-- Top accent stripe -->
            <rect x="0" y="0" width="${this.width}" height="5" fill="url(#stripe)" />

            <!-- Topic badge -->
            <rect x="75" y="70" width="${escapedTopic.length * 14 + 60}" height="42" rx="21" fill="${secondary}" opacity="0.25" />
            <text x="100" y="98" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="600" fill="${accent}" letter-spacing="2">${escapedTopic}</text>

            <!-- Main text -->
            ${textLinesSvg}

            <!-- Bottom separator -->
            <rect x="80" y="${this.height - 100}" width="200" height="3" rx="1.5" fill="url(#stripe)" />

            <!-- Footer -->
            <text x="80" y="${this.height - 55}" font-family="Segoe UI, Arial, sans-serif" font-size="20" fill="white" opacity="0.5">Technical Insights • Powered by AI</text>

            <!-- Corner decoration -->
            <rect x="${this.width - 6}" y="0" width="6" height="${this.height}" fill="url(#stripe)" />
        </svg>`;

        await sharp(Buffer.from(svg)).png().toFile(outputPath);
        console.log(`Image saved to ${outputPath}`);
    }
}

module.exports = ImageGenerator;
