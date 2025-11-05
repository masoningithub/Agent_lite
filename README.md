# Web Task Agent - Chrome Extension

A Manifest V3 Chrome Extension that allows users to execute natural-language commands on web pages using an AI-powered backend.

## Features

- **Natural Language Commands**: Type commands in plain English
- **AI-Powered Planning**: Backend API converts commands to executable actions
- **DOM Manipulation**: Automatically interact with web pages
- **Supported Actions**:
  - `list_images`: Collect all image URLs from the current page
  - `extract_text`: Extract and return body text from the page
  - `click_button`: Find and click buttons/links by text content

## Installation

1. **Download or clone this extension**

2. **Configure the Backend Endpoint**:
   - Open `background.js`
   - Replace the placeholder URL:
     ```javascript
     const WORKER_ENDPOINT = "https://YOUR-WORKER-URL.example.com/plan";
     ```
   - Replace with your actual Cloudflare Worker URL

3. **Load the Extension in Chrome**:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in the top-right corner)
   - Click "Load unpacked"
   - Select the folder containing these extension files
   - The "Web Task Agent" extension should now appear in your extensions list

4. **Pin the Extension** (optional):
   - Click the puzzle piece icon in Chrome's toolbar
   - Find "Web Task Agent" and click the pin icon

## Usage

1. **Open the Extension**:
   - Click the Web Task Agent icon in your browser toolbar
   - A popup will appear with a command input field

2. **Enter a Command**:
   - Type a natural-language command, for example:
     - "list all images on this page"
     - "extract the text from this page"
     - "click the submit button"

3. **Run the Command**:
   - Click the "Run Command" button
   - The extension will send your command to the backend
   - The backend returns a plan (action + parameters)
   - The extension executes the plan on the current page
   - Results appear in the popup

## Architecture

```
User Input (popup.html)
    ↓
popup.js
    ↓
background.js (Service Worker)
    ↓
[Cloudflare Worker API] ← External Backend
    ↓
background.js receives plan
    ↓
content.js executes plan on page
    ↓
Results sent back to popup
```

## Backend API Format

The backend endpoint should accept POST requests with this format:

**Request**:
```json
{
  "command": "list all images"
}
```

**Response**:
```json
{
  "action": "list_images",
  "parameters": {},
  "explanation": "Collecting all images from the page"
}
```

### Supported Actions

- **list_images**: `{ "action": "list_images", "parameters": {} }`
- **extract_text**: `{ "action": "extract_text", "parameters": {} }`
- **click_button**: `{ "action": "click_button", "parameters": { "text": "Submit" } }`

## Development

- **manifest.json**: Extension configuration (Manifest V3)
- **popup.html/js**: User interface
- **background.js**: Service worker handling API communication
- **content.js**: Content script for DOM manipulation

## Notes

- The extension requires `scripting`, `activeTab` permissions and `<all_urls>` host permissions
- The backend endpoint URL is a placeholder and must be configured before use
- Results are displayed in JSON format in the popup
- Console logs are available in the browser's Developer Tools

## Troubleshooting

- **Extension doesn't load**: Check that all files are in the same directory and manifest.json is valid
- **Commands fail**: Verify the backend endpoint URL is correctly configured in background.js
- **No response**: Open Developer Tools (F12) and check the Console for error messages
- **Permission errors**: Ensure the extension has been granted necessary permissions in chrome://extensions/

## License

This is a minimal example extension for demonstration purposes.
