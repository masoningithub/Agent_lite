// content.js - Content script that executes actions on the web page

// Listen for messages from the background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'EXEC_PLAN') {
    runPlan(message.plan);
  }
});

/**
 * Execute the plan received from the backend
 * @param {Object} plan - The plan object with action, parameters, and explanation
 */
function runPlan(plan) {
  console.log('[Web Task Agent] Executing plan:', plan);

  if (!plan || !plan.action) {
    sendError('Invalid plan: missing action field');
    return;
  }

  try {
    switch (plan.action) {
      case 'list_images':
        listImages(plan.parameters);
        break;

      case 'extract_text':
        extractText(plan.parameters);
        break;

      case 'click_button':
        clickButton(plan.parameters);
        break;

      default:
        console.warn('[Web Task Agent] Unknown action:', plan.action);
        sendError(`Unknown action: ${plan.action}`);
        break;
    }
  } catch (error) {
    console.error('[Web Task Agent] Error executing plan:', error);
    sendError(error.message);
  }
}

/**
 * List all images on the page
 */
function listImages(parameters) {
  const images = [...document.images].map(img => ({
    src: img.src,
    alt: img.alt || '',
    width: img.width,
    height: img.height
  }));

  console.log('[Web Task Agent] Found images:', images);

  sendResult({
    action: 'list_images',
    count: images.length,
    images: images
  });
}

/**
 * Extract text from the page body
 */
function extractText(parameters) {
  let text = document.body.innerText || '';

  // Truncate to 2000 characters to avoid overwhelming the result display
  const maxLength = 2000;
  const wasTruncated = text.length > maxLength;

  if (wasTruncated) {
    text = text.substring(0, maxLength) + '...';
  }

  console.log('[Web Task Agent] Extracted text:', text.substring(0, 100) + '...');

  sendResult({
    action: 'extract_text',
    length: text.length,
    truncated: wasTruncated,
    text: text
  });
}

/**
 * Click a button or link whose text contains the specified string
 */
function clickButton(parameters) {
  const searchText = parameters.text || '';

  if (!searchText) {
    sendError('click_button requires a "text" parameter');
    return;
  }

  // Find all clickable elements
  const clickables = document.querySelectorAll('button, input[type=button], input[type=submit], a');

  // Search for an element whose text includes the search string (case-insensitive)
  let foundElement = null;

  for (const element of clickables) {
    const elementText = element.innerText || element.value || '';
    if (elementText.toLowerCase().includes(searchText.toLowerCase())) {
      foundElement = element;
      break;
    }
  }

  if (foundElement) {
    console.log('[Web Task Agent] Clicking element:', foundElement);
    foundElement.click();

    sendResult({
      action: 'click_button',
      success: true,
      clickedText: foundElement.innerText || foundElement.value,
      elementType: foundElement.tagName.toLowerCase()
    });
  } else {
    console.warn('[Web Task Agent] No matching button found for text:', searchText);
    sendError(`No button or link found containing text: "${searchText}"`);
  }
}

/**
 * Send a successful result back to the popup
 */
function sendResult(data) {
  chrome.runtime.sendMessage({
    type: 'RESULT',
    data: data
  });
}

/**
 * Send an error message back to the popup
 */
function sendError(errorMessage) {
  chrome.runtime.sendMessage({
    type: 'ERROR',
    error: errorMessage
  });
}
