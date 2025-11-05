// popup.js - Handles UI interactions in the extension popup

const cmdInput = document.getElementById('cmd');
const runBtn = document.getElementById('run');
const resultPre = document.getElementById('result');

// Display a message in the result area
function displayResult(message) {
  resultPre.textContent = message;
}

// Handle the "Run" button click
runBtn.addEventListener('click', async () => {
  const cmd = cmdInput.value.trim();

  if (!cmd) {
    displayResult('Error: Please enter a command.');
    return;
  }

  try {
    // Disable button while processing
    runBtn.disabled = true;
    displayResult('Processing...');

    // Get the active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab || !tab.id) {
      displayResult('Error: No active tab found.');
      runBtn.disabled = false;
      return;
    }

    // Send message to background script
    chrome.runtime.sendMessage({
      type: 'RUN_CMD',
      cmd: cmd,
      tabId: tab.id
    });

  } catch (error) {
    displayResult(`Error: ${error.message}`);
    runBtn.disabled = false;
  }
});

// Listen for messages from background or content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'RESULT') {
    // Display the result from the content script
    displayResult(JSON.stringify(message.data, null, 2));
    runBtn.disabled = false;
  } else if (message.type === 'ERROR') {
    // Display error messages
    displayResult(`Error: ${message.error}`);
    runBtn.disabled = false;
  } else if (message.type === 'PLAN_RECEIVED') {
    // Show the plan that was received
    displayResult(`Plan received:\n${JSON.stringify(message.plan, null, 2)}\n\nExecuting...`);
  }
});
