const REVIEW_THRESHOLD = 100;

document.getElementById("version").textContent = `v${chrome.runtime.getManifest().version}`;

// Only shown in the popup, which the user opened themselves, after enough successful downloads.
chrome.storage.local.get({ downloadCount: 0 }, ({ downloadCount }) => {
  document.getElementById("review").hidden = downloadCount < REVIEW_THRESHOLD;
});
