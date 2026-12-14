'use strict';

const MENU_ROOT_ID = 'scada-codec-root';
const MENU_OPCUA_ID = 'scada-codec-opcua';
const MENU_MODBUS_ID = 'scada-codec-modbus';

function getLocalePrefix() {
  try {
    const uiLang = (chrome.i18n && chrome.i18n.getUILanguage ? chrome.i18n.getUILanguage() : 'en').toLowerCase();
    return uiLang.startsWith('zh') ? '/zh' : '';
  } catch (_) {
    return '';
  }
}

function t(key, fallback) {
  try {
    const msg = chrome.i18n && chrome.i18n.getMessage ? chrome.i18n.getMessage(key) : '';
    return msg || fallback;
  } catch (_) {
    return fallback;
  }
}

function registerContextMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ROOT_ID,
      title: t('menuRoot', 'SCADA Codec'),
      contexts: ['selection'],
    });

    chrome.contextMenus.create({
      id: MENU_OPCUA_ID,
      parentId: MENU_ROOT_ID,
      title: t('menuDecodeOpcUa', 'Decode OPC UA StatusCode "%s"'),
      contexts: ['selection'],
    });

    chrome.contextMenus.create({
      id: MENU_MODBUS_ID,
      parentId: MENU_ROOT_ID,
      title: t('menuDecodeModbus', 'Decode Modbus Frame / Float32 "%s"'),
      contexts: ['selection'],
    });
  });
}

chrome.runtime.onInstalled.addListener(registerContextMenus);
chrome.runtime.onStartup.addListener(registerContextMenus);

chrome.contextMenus.onClicked.addListener((info) => {
  const raw = (info.selectionText || '').trim();
  if (!raw) return;

  const prefix = getLocalePrefix();

  if (info.menuItemId === MENU_OPCUA_ID) {
    const cleaned = raw.replace(/\s+/g, '').slice(0, 64);
    const url = `https://scadacodec.com${prefix}/tools/opc-ua-status-code-decoder/?code=${encodeURIComponent(cleaned)}`;
    chrome.tabs.create({ url });
    return;
  }

  if (info.menuItemId === MENU_MODBUS_ID) {
    const cleaned = raw.replace(/\s+/g, ' ').slice(0, 256);
    const url = `https://scadacodec.com${prefix}/tools/modbus-frame-decoder/?hex=${encodeURIComponent(cleaned)}`;
    chrome.tabs.create({ url });
  }
});
