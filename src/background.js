const DEBUG = false;
const dlog = (...args) => DEBUG && console.log("[XFetch/bg]", ...args);

const MEDIA_HOSTS = ["pbs.twimg.com", "video.twimg.com"];
const MEDIA_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "gif", "mp4"];

const DEFAULT_SETTINGS = {
  gifEnabled: true,
  gifQuality: "medium",
  filenameTemplate: "{username}_{tweetid}",
};

const QUALITY_PRESETS = {
  low:    { maxWidth: 360, fps: 10 },
  medium: { maxWidth: 480, fps: 15 },
  high:   { maxWidth: 720, fps: 24 },
};

function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(DEFAULT_SETTINGS, resolve);
  });
}

function isMediaUrl(url, ext) {
  const parsed = URL.parse(url);
  return (
    parsed?.protocol === "https:" &&
    MEDIA_HOSTS.includes(parsed.hostname) &&
    MEDIA_EXTENSIONS.includes(ext)
  );
}

const OFFSCREEN_PATH = "src/offscreen.html";

async function ensureOffscreenDocument() {
  const existing = await chrome.offscreen.hasDocument?.();
  if (existing) return;

  await chrome.offscreen.createDocument({
    url: OFFSCREEN_PATH,
    reasons: ["BLOBS"],
    justification: "Decode MP4 frames and encode an animated GIF.",
  });
}

async function convertToGif(mp4Url, filename, tabId, tweetId) {
  dlog("convertToGif start", { mp4Url, filename });
  const settings = await getSettings();
  const quality = QUALITY_PRESETS[settings.gifQuality] ?? QUALITY_PRESETS.medium;

  await ensureOffscreenDocument();
  const response = await chrome.runtime.sendMessage({
    type: "CONVERT_TO_GIF",
    target: "offscreen",
    url: mp4Url,
    tabId,
    tweetId,
    maxWidth: quality.maxWidth,
    fps: quality.fps,
  });
  dlog("convertToGif response", { ok: response?.ok, error: response?.error });
  if (!response?.ok) {
    throw new Error(response?.error ?? "Conversion failed");
  }

  await chrome.downloads.download({
    url: response.dataUrl,
    filename: `${filename}.gif`,
    saveAs: false,
  });
  dlog("convertToGif download dispatched", { filename });
}

function createContextMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "xsave-image",
      title: chrome.i18n.getMessage("saveWithXFetch"),
      contexts: ["image"],
      documentUrlPatterns: ["https://twitter.com/*", "https://x.com/*"],
    });
    chrome.contextMenus.create({
      id: "xsave-video",
      title: chrome.i18n.getMessage("saveWithXFetch"),
      contexts: ["video"],
      documentUrlPatterns: ["https://twitter.com/*", "https://x.com/*"],
    });
  });
}

chrome.runtime.onInstalled.addListener(createContextMenus);
chrome.runtime.onStartup.addListener(createContextMenus);

chrome.contextMenus.onClicked.addListener((info, tab) => {
  const srcUrl = info.srcUrl;
  if (!srcUrl) return;

  if (info.menuItemId === "xsave-image") {
    const base = srcUrl.split("?")[0];
    const extMatch = base.match(/\.([a-z0-9]+)$/i);
    const ext = extMatch ? extMatch[1].toLowerCase() : "jpg";
    if (!isMediaUrl(base, ext)) return;
    chrome.downloads.download({ url: `${base}?name=orig`, filename: `xfetch_${Date.now()}.${ext}` });
  }

  if (info.menuItemId === "xsave-video") {
    if (!isMediaUrl(srcUrl, "mp4")) return;
    const isGif = srcUrl.includes("video.twimg.com/tweet_video/");
    const filename = `xfetch_${Date.now()}`;
    if (isGif) {
      convertToGif(srcUrl, filename, tab?.id, null).catch((err) =>
        dlog("context menu GIF convert error", err)
      );
    } else {
      chrome.downloads.download({ url: srcUrl, filename: `${filename}.mp4` });
    }
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  dlog("message received", message?.type);

  // Progress relay: offscreen → background → content script
  if (message.type === "GIF_PROGRESS" && message.tabId) {
    chrome.tabs.sendMessage(message.tabId, {
      type: "GIF_PROGRESS",
      tweetId: message.tweetId,
      progress: message.progress,
    }).catch(() => {});
    return;
  }

  if (message.type === "DOWNLOAD_FILE") {
    const ext = message.ext || "mp4";
    if (!isMediaUrl(message.url, ext)) {
      sendResponse({ error: "Not an X media link." });
      return;
    }
    chrome.downloads
      .download({
        url: message.url,
        filename: `${message.filename}.${ext}`,
        saveAs: false,
      })
      .then((id) => sendResponse({ id }))
      .catch((err) => sendResponse({ error: err.message }));
    return true;
  }

  if (message.type === "DOWNLOAD_AS_GIF") {
    if (!isMediaUrl(message.url, "mp4")) {
      sendResponse({ ok: false, error: "Not an X media link." });
      return;
    }
    const tabId = sender.tab?.id;
    getSettings().then((settings) => {
      if (!settings.gifEnabled) {
        chrome.downloads
          .download({
            url: message.url,
            filename: `${message.filename}.mp4`,
            saveAs: false,
          })
          .then(() => sendResponse({ ok: true }))
          .catch((err) => sendResponse({ ok: false, error: err.message }));
        return;
      }
      convertToGif(message.url, message.filename, tabId, message.tweetId)
        .then(() => sendResponse({ ok: true }))
        .catch((err) => sendResponse({ ok: false, error: err.message }));
    });
    return true;
  }
});

// --- Download counter ---
// Counts finished downloads started by XFetch. The popup shows a quiet review link once the
// count passes a threshold; nothing ever interrupts the user on the page.

chrome.downloads.onChanged.addListener(async (delta) => {
  if (delta.state?.current !== "complete") return;
  const [item] = await chrome.downloads.search({ id: delta.id });
  if (item?.byExtensionId !== chrome.runtime.id) return;
  const { downloadCount = 0 } = await chrome.storage.local.get("downloadCount");
  await chrome.storage.local.set({ downloadCount: downloadCount + 1 });
});
