// Fills every element marked data-i18n="key" with that message from _locales. The English text
// written in the HTML stays as the fallback if a key is missing.
document.documentElement.lang = chrome.i18n.getUILanguage();
document.documentElement.dir = chrome.i18n.getMessage("@@bidi_dir") || "ltr";
for (const el of document.querySelectorAll("[data-i18n]")) {
  const text = chrome.i18n.getMessage(el.dataset.i18n);
  if (text) el.textContent = text;
}
