'use strict';

(function (root) {
  function extractOpcUaToken(raw) {
    const text = String(raw || '').trim();
    if (!text) return '';
    const hex = text.match(/\b0[xX][0-9a-fA-F]{1,8}\b/);
    if (hex) return hex[0];
    const symbolic = text.match(/\b(?:Bad|Good|Uncertain)_[A-Za-z0-9_]+\b/);
    if (symbolic) return symbolic[0];
    const decimal = text.match(/(?:^|[^\d-])(-?\d{6,10})(?!\d)/);
    if (decimal) return decimal[1];
    const compact = text.replace(/\s+/g, '');
    return compact.length <= 64 && /^[0-9a-fA-FxX-]+$/.test(compact) ? compact : '';
  }

  function extractModbusHex(raw) {
    const text = String(raw || '');
    const token = '(?:0[xX])?[0-9a-fA-F]{2}';
    const runRe = new RegExp(`\\b${token}\\b(?:[\\s,;:|_\\-]+\\b${token}\\b)+`, 'g');
    const tokenRe = new RegExp(`\\b${token}\\b`, 'g');
    let best = null;
    let match;
    while ((match = runRe.exec(text)) !== null) {
      const tokens = match[0].match(tokenRe) || [];
      if (!best || tokens.length > best.length) best = tokens;
    }
    if (best && best.length >= 3) {
      return best.map((t) => t.replace(/^0x/i, '').toUpperCase()).join(' ');
    }
    const compact = text.replace(/\s+/g, ' ').trim();
    return compact.length <= 256 ? compact : compact.slice(0, 256);
  }

  const api = { extractOpcUaToken, extractModbusHex };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ScadaSelection = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
