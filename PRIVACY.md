# Privacy Policy

**Last updated: December 2026**

XFetch is a browser extension that downloads media from X (Twitter). This policy explains what it does and does not do with your data.

## What XFetch does not do

- XFetch does not collect any personal data.
- XFetch does not track your browsing activity.
- XFetch does not send any information to any external server or third party.
- XFetch does not use analytics, telemetry, or crash reporting.
- XFetch does not store any downloaded media, browsing history, or tweet content.

## What XFetch stores

XFetch saves your own settings (GIF conversion on/off, quality preset, and filename template) using your browser's extension sync storage. Depending on your browser and sync settings, they may sync across your devices through your browser account. They are never sent to an XFetch server.

XFetch also keeps a count of completed downloads in your browser's local extension storage. It is used only to decide when to show a "leave a review" link in the extension popup, and it never leaves your device.

Both are removed when you uninstall the extension.

## What XFetch does

When you click the download button on a tweet, XFetch:

1. Finds the media links in the post data x.com has already loaded in your tab, then downloads the files directly from X's media servers. The post data stays in your tab, and XFetch keeps only the media links, in memory, until you reload or close the page.
2. For GIFs: decodes and re-encodes the video locally in your browser using an embedded encoder. This process happens entirely on your device.
3. Saves the resulting file to your computer via your browser's built-in download system.

No data leaves your device except the requests made directly to X's servers to retrieve the media you asked to download.

## Contact

If you have questions, open an issue at https://github.com/SSalem00/Xsave/issues.
