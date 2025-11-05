// background.js - Service worker that handles API calls and message routing

// CONFIGURATION: Replace with your actual Cloudflare Worker URL
const WORKER_ENDPOINT = "https://YOUR-WORKER-URL.example.com/plan";

// Listen for messages from the popup or content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'RUN_CMD') {
    handleRunCommand(message.cmd, message.tabId);
  } else if (message.type === 'RESULT' || message.type === 'ERROR') {
    // Forward results from content script back to popup
    chrome.runtime.sendMessage(message);
  }
});

/**
 * Handle the RUN_CMD message by calling the backend API
 * and forwarding the plan to the content script
 */
async function handleRunCommand(cmd, tabId) {
  try {
    // Call the Cloudflare Worker endpoint
    const response = await fetch(WORKER_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ command: cmd })
    });

    if (!response.ok) {
      throw new Error(`API returned status ${response.status}: ${response.statusText}`);
    }

    // Parse the JSON plan
    const plan = await response.json();

    // Notify popup that we received a plan
    chrome.runtime.sendMessage({
      type: 'PLAN_RECEIVED',
      plan: plan
    });

    // Forward the plan to the content script in the specified tab
    chrome.tabs.sendMessage(tabId, {
      type: 'EXEC_PLAN',
      plan: plan
    });

  } catch (error) {
    console.error('Error in handleRunCommand:', error);

    // Send error back to popup
    chrome.runtime.sendMessage({
      type: 'ERROR',
      error: error.message
    });
  }
}
