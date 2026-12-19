# XFetch — X (Twitter) Video, Image & GIF Downloader for Chrome

Free Chrome extension that adds a download button to every post on X (Twitter). Saves videos at the highest quality, images at original resolution, and GIFs as **real animated `.gif` files**, converted locally in your browser. No account, no analytics, nothing uploaded.

Works in Chrome, Edge, Brave and other Chromium browsers · 13 languages · [Website](https://xfetch.devsvault.xyz/)

**[Get XFetch on the Chrome Web Store](https://chromewebstore.google.com/detail/xfetch-%E2%80%94-x-twitter-video/mlnfmnjccjcbimjfblnlhidfmooocepi)**

![Download button on a tweet](https://raw.githubusercontent.com/SSalem00/assets/main/screenshot.png)

## Why XFetch

Twitter "GIFs" are actually MP4s. Most downloaders hand you that MP4 or send you to a converter site. XFetch turns them into real animated `.gif` files right in your browser. No uploads, no extra steps.

## Features

- Download button added to every post with video, GIFs, or images
- Videos at the highest bitrate X stores; images at original resolution (`name=orig`)
- Real `.gif` output, converted locally (or keep the original MP4)
- Multi-image posts saved in one click, numbered automatically
- Right-click any image or video → **Save with XFetch**
- Live conversion progress shown on the button
- Custom filename templates
- Works on twitter.com and x.com
- UI in 13 languages: English, Español, Português (Brasil), Français, Deutsch, Русский, Türkçe, العربية, Bahasa Indonesia, 日本語, 한국어, 简体中文, 繁體中文

## Permissions

| Permission | Why |
|---|---|
| `downloads` | Save the files you request |
| `storage` | Remember your settings |
| `offscreen` | Run GIF encoding without blocking the page |
| `contextMenus` | Right-click "Save with XFetch" |
| x.com, twitter.com, `video.twimg.com` | Add buttons, read the post data the page has already loaded, and download media from X's own servers. No other sites. |

## Guides

- [Download a GIF from X as a real .gif file](https://xfetch.devsvault.xyz/how-to-download-twitter-gif)
- [Download X videos in Chrome](https://xfetch.devsvault.xyz/download-twitter-video)
- [Save X images at original resolution](https://xfetch.devsvault.xyz/save-twitter-images-original-quality)

## Settings

Right-click the extension icon and choose **Options**.

- **GIF conversion**: toggle on or off (off saves the original MP4 instead)
- **Quality preset**: Low (360p, 10fps), Medium (480p, 15fps), High (720p, 24fps)
- **Filename template**: supports `{username}`, `{tweetid}`, `{date}`, `{type}`, `{index}` tokens

## Notes

- Does not work on private or protected tweets.
- Higher quality presets produce larger files and take longer. Medium is a good default.
- Gets media links from the post data x.com already loads in your tab, so it sends no extra requests to X. Personal use only, please respect X's ToS.

## Stack

Plain JS, Manifest V3, no build step. [gifenc](https://github.com/mattdesl/gifenc) handles GIF encoding inside an offscreen document.

## Source code

The source is public so anyone can check what the extension does. It is not released under an open-source license: all rights reserved.

## Privacy

See [PRIVACY.md](PRIVACY.md).
