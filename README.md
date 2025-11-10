## Amazon Listing Assistant (React + Vite)

Generate SEO-aware product titles and descriptions for Amazon from your product images using Google Gemini.

### Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the dev server:
   ```bash
   npm run dev
   ```

### Usage
1. Open the app (shown in the terminal, usually `http://localhost:5173`).
2. Paste your Google AI Studio API key (get one at `https://aistudio.google.com/app/apikey`).
3. Drag-and-drop or select one or more product images.
4. Optionally set a target keyword.
5. Click “Generate Title & Description”.
6. Review and edit the generated content. Use copy buttons to paste into Amazon.

### Notes
- Your API key is used only in the browser session and not stored.
- SEO helpers include length checks, keyword presence hints, slug suggestion, and a meta preview.
- Be sure your listing complies with Amazon’s product listing policies.
