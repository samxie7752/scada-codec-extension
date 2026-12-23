'use strict';

(function () {
  const D = window.ScadaDecoders;

  const UI = {
    en: {
      brandSub: 'Offline Protocol Quick Decoder',
      badgeOffline: '100% Local',
      langSwitch: '中文',
      tabOpcUa: 'OPC UA StatusCode',
      tabModbus: 'Modbus Float32 / CRC',
      opcuaLabel: 'Hex, Negative Int32, or Symbolic Name',
      opcuaPlaceholder: 'e.g. 0x80340000, -2144075776, Bad_Timeout',
      modbusLabel: '4-Byte Float Hex or Modbus RTU/TCP Frame',
      modbusPlaceholder: 'e.g. 80 00 43 66 or 01 03 00 00 00 02 C4 0B',
      chipOverflow: 'Overflow',
      chipFloat: 'Float 230.5',
      chipCrc: 'RTU CRC ✓',
      chipExc: 'Exc 0x0B',
      chipResp: 'Resp+Float',
      opcuaErr: 'Enter a 32-bit hex code (0x80340000), signed Int32 (-2144075776), or symbolic name (Bad_NodeIdUnknown).',
      modbusErr: 'Enter even-length hex bytes (e.g. 80 00 43 66 or 01 03 00 00 00 02 C4 0B).',
      hexLabel: 'Hex (UInt32)',
      signedLabel: 'Signed Int32 (.NET/Java)',
      fixPrefix: 'Fix:',
      unknownOpcUa: (baseHex) => `Base StatusCode <span class="mono">${baseHex}</span>. Click below to inspect all 32 bits visually on scadacodec.com.`,
      floatTitle: 'IEEE 754 Float32 (4 Byte Orders)',
      fourBytes: '4 Bytes',
      thOrder: 'Order',
      thHex: 'Reordered Hex',
      thFloat: 'Float32',
      excPrefix: 'Exception',
      appendCrcHint: (crc) => `If your input has no trailing CRC yet, append wire-order CRC-16: <strong class="mono">${crc}</strong>.`,
      validFrameHint: (proto, n) => `Valid ${proto} frame (${n} bytes). Open scadacodec.com below for full byte-segmented SVG breakdown.`,
      ctaOpcUa: 'Open Full Visual SVG & Fix Guide on scadacodec.com ↗',
      ctaModbus: 'Open Full Modbus Frame & Code Snippets on scadacodec.com ↗',
      footerTip: 'Tip: Select any hex/error on a webpage → Right-click → <strong>SCADA Codec</strong>',
    },
    zh: {
      brandSub: '工控协议离线速查解码器',
      badgeOffline: '100% 本地',
      langSwitch: 'EN',
      tabOpcUa: 'OPC UA 状态码',
      tabModbus: 'Modbus 浮点 / CRC',
      opcuaLabel: '输入十六进制、负 Int32 或符号名',
      opcuaPlaceholder: '例如 0x80340000、-2144075776、Bad_Timeout',
      modbusLabel: '输入 4 字节浮点 Hex 或完整 RTU/TCP 报文',
      modbusPlaceholder: '例如 80 00 43 66 或 01 03 00 00 00 02 C4 0B',
      chipOverflow: '队列溢出',
      chipFloat: '浮点 230.5',
      chipCrc: 'RTU CRC ✓',
      chipExc: '异常 0x0B',
      chipResp: '响应+浮点',
      opcuaErr: '请输入 32 位十六进制（0x80340000）、负 Int32（-2144075776）或符号名（Bad_NodeIdUnknown）。',
      modbusErr: '请输入偶数长度十六进制字节（如 80 00 43 66 或 01 03 00 00 00 02 C4 0B）。',
      hexLabel: '十六进制 (UInt32)',
      signedLabel: '有符号 Int32 (日志常见)',
      fixPrefix: '排查建议：',
      unknownOpcUa: (baseHex) => `基础状态码 <span class="mono">${baseHex}</span>，点击下方按钮到 scadacodec.com 查看完整 32 位 SVG 位域拆解。`,
      floatTitle: 'IEEE 754 Float32（4 种字节序对照）',
      fourBytes: '4 字节',
      thOrder: '字节序',
      thHex: '重排后 Hex',
      thFloat: 'Float32 数值',
      excPrefix: '异常码',
      appendCrcHint: (crc) => `若报文尚未附带校验码，应追加的线序 CRC-16 为：<strong class="mono">${crc}</strong>。`,
      validFrameHint: (proto, n) => `有效 Modbus ${proto} 报文（共 ${n} 字节）。点击下方去官网查看彩色 SVG 分段解析。`,
      ctaOpcUa: '前往 scadacodec.com 查看完整 SVG 位域与修复指南 ↗',
      ctaModbus: '前往 scadacodec.com 查看完整报文分段与代码生成 ↗',
      footerTip: '提示：网页选中任意 Hex/报错码 → 右键 → <strong>SCADA Codec 工控解码</strong>',
    },
  };

  function detectInitialLang() {
    try {
      const saved = localStorage.getItem('scada_codec_ext_lang');
      if (saved === 'en' || saved === 'zh') return saved;
    } catch (_) {}
    const browserLang = (
      (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getUILanguage
        ? chrome.i18n.getUILanguage()
        : navigator.language) || 'en'
    ).toLowerCase();
    return browserLang.startsWith('zh') ? 'zh' : 'en';
  }

  let lang = detectInitialLang();
  let activeTab = 'opcua';

  const tabBtns = document.querySelectorAll('.tab');
  const panelOpcUa = document.getElementById('panel-opcua');
  const panelModbus = document.getElementById('panel-modbus');
  const opcuaInput = document.getElementById('opcua-input');
  const modbusInput = document.getElementById('modbus-input');
  const opcuaResult = document.getElementById('opcua-result');
  const modbusResult = document.getElementById('modbus-result');
  const openFullLink = document.getElementById('open-full-link');
  const langToggle = document.getElementById('lang-toggle');

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function applyStaticText() {
    const t = UI[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : 'en';
    document.getElementById('brand-sub').textContent = t.brandSub;
    document.getElementById('badge-offline').textContent = t.badgeOffline;
    langToggle.textContent = t.langSwitch;
    document.getElementById('tab-opcua').textContent = t.tabOpcUa;
    document.getElementById('tab-modbus').textContent = t.tabModbus;
    document.getElementById('opcua-label').textContent = t.opcuaLabel;
    opcuaInput.placeholder = t.opcuaPlaceholder;
    document.getElementById('modbus-label').textContent = t.modbusLabel;
    modbusInput.placeholder = t.modbusPlaceholder;
    document.getElementById('chip-overflow').textContent = t.chipOverflow;
    document.getElementById('chip-float').textContent = t.chipFloat;
    document.getElementById('chip-crc').textContent = t.chipCrc;
    document.getElementById('chip-exc').textContent = t.chipExc;
    document.getElementById('chip-resp').textContent = t.chipResp;
    document.getElementById('footer-tip').innerHTML = t.footerTip;
  }

  function updateFooterLink() {
    const t = UI[lang];
    const prefix = lang === 'zh' ? '/zh' : '';
    if (activeTab === 'opcua') {
      const val = opcuaInput.value.trim();
      const hash = val ? `#code=${encodeURIComponent(val)}` : '';
      openFullLink.href = `https://scadacodec.com${prefix}/tools/opc-ua-status-code-decoder/${hash}`;
      openFullLink.textContent = t.ctaOpcUa;
    } else {
      const val = modbusInput.value.trim();
      const hash = val ? `#hex=${encodeURIComponent(val)}` : '';
      openFullLink.href = `https://scadacodec.com${prefix}/tools/modbus-frame-decoder/${hash}`;
      openFullLink.textContent = t.ctaModbus;
    }
  }

  function renderOpcUa() {
    const t = UI[lang];
    const raw = opcuaInput.value.trim();
    updateFooterLink();

    const parsed = D.parseOpcUaInput(raw);
    if (parsed === null) {
      opcuaResult.innerHTML = `<div class="err-msg">${esc(t.opcuaErr)}</div>`;
      return;
    }

    const res = D.decodeOpcUaStatusCode(parsed);
    const pillClass =
      res.severity === 'Good'
        ? 'pill-good'
        : res.severity === 'Uncertain'
        ? 'pill-uncertain'
        : res.severity === 'Reserved'
        ? 'pill-reserved'
        : 'pill-bad';

    const title = res.matched ? res.matched.name : `${res.severity} (SubCode ${res.subCodeHex})`;
    const flagsHtml = res.flags.length
      ? `<div class="flag-row">${res.flags
          .map((f) => `<span class="flag-tag">${esc(lang === 'zh' ? f.zh : f.en)}</span>`)
          .join('')}</div>`
      : '';

    let detailHtml = '';
    if (res.matched) {
      const desc = lang === 'zh' ? res.matched.descZh : res.matched.descEn;
      const fix = lang === 'zh' ? res.matched.fixZh : res.matched.fixEn;
      detailHtml = `<div class="desc">${esc(desc)}</div>${
        fix ? `<div class="fix"><strong>${esc(t.fixPrefix)}</strong> ${esc(fix)}</div>` : ''
      }`;
    } else {
      detailHtml = `<div class="desc">${t.unknownOpcUa(esc(res.baseHex))}</div>`;
    }

    opcuaResult.innerHTML = `
      <div class="row-top">
        <div class="sym-name mono">${esc(title)}</div>
        <span class="pill ${pillClass}">${esc(res.severity)}</span>
      </div>
      <div class="kv-grid">
        <div class="kv">
          <div class="kv-k">${esc(t.hexLabel)}</div>
          <div class="kv-v mono">${esc(res.hex)}</div>
        </div>
        <div class="kv">
          <div class="kv-k">${esc(t.signedLabel)}</div>
          <div class="kv-v mono">${esc(res.signedInt32)}</div>
        </div>
      </div>
      ${flagsHtml}
      ${detailHtml}
    `;
  }

  function renderFloatTable(floats) {
    const t = UI[lang];
    return `
      <table class="table mono">
        <thead>
          <tr><th>${esc(t.thOrder)}</th><th>${esc(t.thHex)}</th><th>${esc(t.thFloat)}</th></tr>
        </thead>
        <tbody>
          ${floats
            .map(
              (r) =>
                `<tr class="${r.order === 'CDAB' ? 'highlight' : ''}">
                  <td>${esc(r.order)}</td>
                  <td>${esc(r.hex)}</td>
                  <td>${esc(r.formatted)}</td>
                </tr>`
            )
            .join('')}
        </tbody>
      </table>
    `;
  }

  function renderModbus() {
    const t = UI[lang];
    const raw = modbusInput.value.trim();
    updateFooterLink();

    const res = D.inspectModbusQuick(raw);
    if (!res.valid) {
      modbusResult.innerHTML = `<div class="err-msg">${esc(t.modbusErr)}</div>`;
      return;
    }

    if (res.kind === 'float32') {
      modbusResult.innerHTML = `
        <div class="row-top">
          <div class="sym-name">${esc(t.floatTitle)}</div>
          <span class="pill pill-good">${esc(t.fourBytes)}</span>
        </div>
        ${renderFloatTable(res.floats)}
      `;
      return;
    }

    const crcPill =
      res.protocol === 'TCP'
        ? '<span class="pill pill-good">Modbus TCP</span>'
        : res.crcValid
        ? '<span class="pill pill-good">RTU · CRC ✓</span>'
        : `<span class="pill pill-bad">RTU · CRC ✗ (${esc(res.crcExpected)})</span>`;

    let bodyHtml = '';
    if (res.isException && res.exception) {
      const exName = lang === 'zh' ? res.exception.nameZh : res.exception.nameEn;
      const exFix = lang === 'zh' ? res.exception.fixZh : res.exception.fixEn;
      bodyHtml = `
        <div class="desc"><strong>${esc(t.excPrefix)} ${esc(res.exception.hex)} — ${esc(exName)}</strong></div>
        <div class="fix"><strong>${esc(t.fixPrefix)}</strong> ${esc(exFix)}</div>
      `;
    } else if (res.floats) {
      bodyHtml = renderFloatTable(res.floats);
    } else if (res.protocol === 'RTU' && !res.crcValid) {
      bodyHtml = `<div class="desc">${t.appendCrcHint(esc(res.crcIfAppended))}</div>`;
    } else {
      bodyHtml = `<div class="desc">${t.validFrameHint(esc(res.protocol), esc(res.byteCount))}</div>`;
    }

    modbusResult.innerHTML = `
      <div class="row-top">
        <div class="sym-name mono">Unit #${esc(res.unitId)} · FC ${esc(res.rawFcHex)}</div>
        ${crcPill}
      </div>
      ${bodyHtml}
    `;
  }

  function renderAll() {
    applyStaticText();
    renderOpcUa();
    renderModbus();
  }

  langToggle.addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : 'en';
    try {
      localStorage.setItem('scada_codec_ext_lang', lang);
    } catch (_) {}
    renderAll();
  });

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      tabBtns.forEach((b) => {
        const isCurrent = b.dataset.tab === activeTab;
        b.classList.toggle('active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      });
      panelOpcUa.classList.toggle('active', activeTab === 'opcua');
      panelModbus.classList.toggle('active', activeTab === 'modbus');
      updateFooterLink();
    });
  });

  document.querySelectorAll('[data-opcua]').forEach((chip) => {
    chip.addEventListener('click', () => {
      opcuaInput.value = chip.dataset.opcua;
      renderOpcUa();
    });
  });

  document.querySelectorAll('[data-modbus]').forEach((chip) => {
    chip.addEventListener('click', () => {
      modbusInput.value = chip.dataset.modbus;
      renderModbus();
    });
  });

  opcuaInput.addEventListener('input', renderOpcUa);
  modbusInput.addEventListener('input', renderModbus);

  renderAll();
})();
