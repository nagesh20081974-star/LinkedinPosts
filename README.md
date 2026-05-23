# LinkedIn AutoPost System

This system automatically generates and posts technical insights to your LinkedIn profile every 6 hours.

## Features
- **AI-Powered Content**: Specifically tailored for .NET, React, SQL Server, Cloud, and more.
- **Dynamic Visuals**: Programmatically generates professional images for each post.
- **Automated Scheduling**: Runs in the background using `node-cron`.

## Setup Instructions

### 1. LinkedIn Developer App
1. Go to the [LinkedIn Developer Portal](https://www.linkedin.com/developers/).
2. Create an App and verify it with a Company Page (or your personal profile if eligible).
3. Under the **Products** tab, request access to **"Share on LinkedIn"**.
4. Create an **Access Token** using the **Token Generator** tool with `w_member_social` permission.

### 2. Google Gemini API
1. Get an API key from [Google AI Studio](https://aistudio.google.com/).

### 3. Local Configuration
1. Clone/Open this folder in your terminal.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```
4. Fill in your `LINKEDIN_ACCESS_TOKEN` and `GOOGLE_GEMINI_API_KEY`.
5. Run the helper to get your Member URN:
   ```bash
   node scripts/setup-linkedin.js
   ```
6. Add the returned URN to your `.env` as `LINKEDIN_PERSON_URN`.

### 4. Running the System
- **Start the scheduler**:
  ```bash
  npm start
  ```
- **Test a single post (Generation only)**:
  ```bash
  node scripts/test-gen.js
  ```

## Topics Covered
- .NET Core / MVC / Web API
- ReactJS / Angular / TypeScript
- Nodejs
- SQL Server / PostgreSQL
- Azure / AWS
- Software Architecture
- Data Analysis
