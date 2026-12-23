'use strict';

importScripts('lib/site-links.js', 'lib/selection.js');

const MENU_ROOT_ID = 'scada-codec-root';
const MENU_OPCUA_ID = 'scada-codec-opcua';
const MENU_MODBUS_ID = 'scada-codec-modbus';
const MENU_IEC104_ID = 'scada-codec-iec104';

function getUiLang() {
  try {
    const uiLang = (chrome.i18n && chrome.i18n.getUILanguage ? chrome.i18n.getUILanguage() : 'en').toLowerCase();
    if (uiLang.startsWith('zh')) return 'zh';
    if (uiLang.startsWith('de')) return 'de';
    return 'en';
  } catch (_) {
    return 'en';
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
      title: t('menuDecodeOpcUa', 'Decode OPC UA StatusCode'),
      contexts: ['selection'],
    });

    chrome.contextMenus.create({
      id: MENU_MODBUS_ID,
      parentId: MENU_ROOT_ID,
      title: t('menuDecodeModbus', 'Decode Modbus Frame / Float32'),
      contexts: ['selection'],
    });

    chrome.contextMenus.create({
      id: MENU_IEC104_ID,
      parentId: MENU_ROOT_ID,
      title: t('menuDecodeIec104', 'Decode IEC 104 Frame'),
      contexts: ['selection'],
    });
  });
}

chrome.runtime.onInstalled.addListener(registerContextMenus);
chrome.runtime.onStartup.addListener(registerContextMenus);

chrome.contextMenus.onClicked.addListener((info) => {
  const raw = (info.selectionText || '').trim();
  if (!raw) return;
  const lang = getUiLang();

  if (info.menuItemId === MENU_OPCUA_ID) {
    const token = ScadaSelection.extractOpcUaToken(raw);
    if (!token) return;
    chrome.tabs.create({ url: ScadaSiteLinks.buildOpcUaToolUrl(lang, token) });
    return;
  }

  if (info.menuItemId === MENU_MODBUS_ID) {
    const hex = ScadaSelection.extractModbusHex(raw);
    if (!hex) return;
    chrome.tabs.create({ url: ScadaSiteLinks.buildModbusToolUrl(lang, hex) });
    return;
  }

  if (info.menuItemId === MENU_IEC104_ID) {
    const hex = ScadaSelection.extractModbusHex(raw);
    if (!hex) return;
    chrome.tabs.create({ url: ScadaSiteLinks.buildIec104ToolUrl(lang, hex) });
  }
});
