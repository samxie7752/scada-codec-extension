'use strict';

(function (root) {
  const SITE_ORIGIN = 'https://scadacodec.com';
  const DE_LOGICAL_PATHS = new Set([
    '/',
    '/tools/opc-ua-status-code-decoder',
    '/tools/modbus-frame-decoder',
    '/tools/modbus-rs485-timing-calculator',
    '/tools/iec-104-frame-decoder',
    '/tools/4-20ma-scaling-calculator',
    '/modbus-exception-code',
    '/opc-ua-status-code',
    '/offline-pro',
  ]);

  function normalizePath(logicalPath) {
    const clean = String(logicalPath || '/').startsWith('/') ? String(logicalPath) : `/${logicalPath}`;
    const trimmed = clean.replace(/\/+$/, '');
    return trimmed || '/';
  }

  function localePath(lang, logicalPath) {
    const path = normalizePath(logicalPath);
    if (lang === 'de' && !DE_LOGICAL_PATHS.has(path)) return localePath('en', path);
    if (lang === 'en') return path === '/' ? '/' : `${path}/`;
    if (path === '/') return `/${lang}/`;
    return `/${lang}${path}/`;
  }

  function buildUrl(lang, logicalPath, hashKey, value) {
    const path = localePath(lang, logicalPath);
    const hash = value ? `#${hashKey}=${encodeURIComponent(String(value))}` : '';
    return `${SITE_ORIGIN}${path}${hash}`;
  }

  function buildOpcUaToolUrl(lang, value) {
    return buildUrl(lang, '/tools/opc-ua-status-code-decoder', 'code', value);
  }

  function buildModbusToolUrl(lang, value) {
    return buildUrl(lang, '/tools/modbus-frame-decoder', 'hex', value);
  }

  function buildIec104ToolUrl(lang, value) {
    return buildUrl(lang, '/tools/iec-104-frame-decoder', 'hex', value);
  }

  function buildAnalog420ToolUrl(lang) {
    return buildUrl(lang, '/tools/4-20ma-scaling-calculator');
  }

  function buildRs485ToolUrl(lang) {
    return buildUrl(lang, '/tools/modbus-rs485-timing-calculator');
  }

  function buildOpcUaGuideUrl(lang, slug) {
    return buildUrl(lang, `/opc-ua-status-code/${encodeURIComponent(slug)}`);
  }

  function buildModbusExceptionGuideUrl(lang, slug) {
    return buildUrl(lang, `/modbus-exception-code/${encodeURIComponent(slug)}`);
  }

  function buildModbusExceptionHubUrl(lang) {
    return buildUrl(lang, '/modbus-exception-code');
  }

  const api = {
    SITE_ORIGIN,
    DE_LOGICAL_PATHS,
    localePath,
    buildUrl,
    buildOpcUaToolUrl,
    buildModbusToolUrl,
    buildIec104ToolUrl,
    buildAnalog420ToolUrl,
    buildRs485ToolUrl,
    buildOpcUaGuideUrl,
    buildModbusExceptionGuideUrl,
    buildModbusExceptionHubUrl,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ScadaSiteLinks = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
