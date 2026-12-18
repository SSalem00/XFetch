// Runs in x.com's own page context to read the tweet data the site already fetches,
// since the syndication endpoint now rejects extension requests.
const mediaByTweetId = new Map();

function mediaItems(mediaList) {
  const items = [];
  for (const media of mediaList) {
    if (media.type === "video" || media.type === "animated_gif") {
      const variants = (media.video_info?.variants ?? []).filter(
        (variant) => variant.content_type === "video/mp4"
      );
      if (variants.length === 0) continue;
      variants.sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0));
      items.push({ type: media.type, url: variants[0].url });
    } else if (media.type === "photo") {
      const baseUrl = media.media_url_https;
      if (!baseUrl) continue;
      const extMatch = baseUrl.match(/\.([a-z0-9]+)$/i);
      const ext = extMatch ? extMatch[1].toLowerCase() : "jpg";
      items.push({ type: "photo", url: `${baseUrl}?name=orig`, ext });
    }
  }
  return items;
}

function collectMedia(node) {
  if (!node || typeof node !== "object") return;
  const mediaList = node.legacy?.extended_entities?.media;
  if (node.rest_id && Array.isArray(mediaList)) {
    mediaByTweetId.set(node.rest_id, mediaItems(mediaList));
  }
  for (const key in node) {
    collectMedia(node[key]);
  }
}

const originalOpen = XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open = function (method, url, ...rest) {
  if (String(url).includes("/graphql/")) {
    this.addEventListener("load", () => {
      collectMedia(this.responseType === "json" ? this.response : JSON.parse(this.responseText));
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
