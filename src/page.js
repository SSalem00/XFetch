// Runs in x.com's own page context to read the tweet data the site already fetches,
// since the syndication endpoint now rejects extension requests.
const mediaByTweetId = new Map();

function mediaItems(mediaList) {
  const items = [];
  const seenUrls = new Set();
  for (const media of mediaList) {
    let item;
    if (Array.isArray(media.video_info?.variants)) {
      const variants = media.video_info.variants.filter(
        (variant) => variant.content_type === "video/mp4"
      );
      if (variants.length === 0) continue;
      variants.sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0));
      item = { type: media.type, url: variants[0].url };
    } else {
      const baseUrl = media.media_url_https;
      const extMatch = baseUrl.match(/\.([a-z0-9]+)$/i);
      const ext = extMatch ? extMatch[1].toLowerCase() : "jpg";
      item = { type: "photo", url: `${baseUrl}?name=orig`, ext };
    }
    // The same media can appear in both entities and extended_entities.
    if (seenUrls.has(item.url)) continue;
    seenUrls.add(item.url);
    items.push(item);
  }
  return items;
}

// Searches anywhere under a tweet instead of a fixed path, so X moving fields around doesn't break it.
function findMedia(node, found) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node.video_info?.variants) || (node.type === "photo" && node.media_url_https)) {
    found.push(node);
    return;
  }
  for (const key in node) {
    // A nested rest_id is a quoted tweet or a user, which gets its own entry.
    if (node[key]?.rest_id) continue;
    findMedia(node[key], found);
  }
}

function collectMedia(node) {
  if (!node || typeof node !== "object") return;
  if (node.rest_id) {
    const found = [];
    findMedia(node, found);
    const items = mediaItems(found);
    if (items.length > 0) {
      mediaByTweetId.set(node.rest_id, items);
    }
  }
  for (const key in node) {
    collectMedia(node[key]);
  }
}

const originalOpen = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function (method, url, ...rest) {
  if (String(url).includes("/graphql/")) {
    this.addEventListener("load", () => {
      if (this.responseType === "json") {
        collectMedia(this.response);
        return;
      }
      try {
        collectMedia(JSON.parse(this.responseText));
      } catch {
        // Not JSON (error page, empty body): nothing to collect.
      }
    });
  }
  return originalOpen.call(this, method, url, ...rest);
};

const originalFetch = window.fetch;
window.fetch = async function (...args) {
  const response = await originalFetch.apply(this, args);
  const url = args[0] instanceof Request ? args[0].url : String(args[0]);
  if (url.includes("/graphql/")) {
    response.clone().json().then(collectMedia, () => {});
  }
  return response;
};

window.addEventListener("message", (event) => {
  if (event.source !== window || event.data?.type !== "xfetch-get-media") return;
  const tweetId = event.data.tweetId;
  window.postMessage({ type: "xfetch-media", tweetId, items: mediaByTweetId.get(tweetId) ?? null }, location.origin);
});
