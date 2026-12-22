async function toggle(tabId: number): Promise<void> {
  try {
    await chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'] });
  } catch (error) {
    console.error(error);
    await chrome.action.setBadgeText({ tabId, text: '!' });
  }
}

chrome.action.onClicked.addListener(({ id }) => {
  if (id !== undefined) void toggle(id);
});
