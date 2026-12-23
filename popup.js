'use strict';

(function () {
  const D = window.ScadaDecoders;
  const L = window.ScadaSiteLinks;
  const I = window.ScadaIec104;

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
      chipNoCrc: 'No CRC',
      chipClipped: 'Clipped',
      modeLabel: 'Protocol',
      modeAuto: 'Auto (RTU/TCP)',
      modeRtu: 'Force RTU',
      modeTcp: 'Force TCP',
      dirLabel: 'Direction',
      dirAuto: 'Auto',
      dirReq: 'Request',
      dirResp: 'Response',
      crcMissingPill: 'RTU · CRC missing',
      crcBadPill: (got, exp) => `RTU · CRC ✗ (${got} vs ${exp})`,
      rtuDiagTitle: 'RTU CRC Failed — Frame Length Diagnostic',
      rtuDiagShort: (n) => `short by ${n} byte${n === 1 ? '' : 's'}`,
      rtuDiagExtra: (n) => `${n} extra trailing byte${n === 1 ? '' : 's'}`,
      rtuDiagOk: 'exact length match',
      received: 'Received',
      expected: 'Expected',
      declaredByteCount: 'Declared Byte Count',
      rtuDiagShortText:
        'Frame length does not match the declared/expected length. Check RTU inter-frame timing (t3.5), master-side read truncation, or RS-485 DE/RE direction-switching timing first.',
      rtuDiagExtraText:
        'Frame is longer than expected. Check for trailing bytes from a previous/next frame, or a wrong response byte count.',
      rtuDiagOkText:
        'Frame length is complete. Check bus noise, missing 120 Ω termination resistors, or fail-safe bias resistors first. If every poll reproduces the exact same bad CRC bytes at the same position, suspect deterministic last-stop-bit / DE/RE (TXE vs TC) truncation rather than random noise.',
      possibleClipped: (received, expected) =>
        `Auto Dir treated this ${received}-byte frame as a Request; if it is a slave Response with Byte Count = ${expected - 5} (expects ${expected} bytes), switch Dir → Response to inspect the ${expected - received}-byte tail clip.`,
      registersTitle: 'Decoded 16-Bit Registers',
      thReg: 'Reg',
      thHex: 'Hex',
      thUint: 'UInt16',
      thInt: 'Int16',
      coilsTitle: 'Decoded Coils / Discrete Inputs',
      coilsMore: (n) => `+${n} more bits not shown`,
      guideLink: 'Read full troubleshooting guide →',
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
      opcuaGuide: 'Read full fix guide →',
      copyJson: 'Copy JSON',
      copied: 'Copied!',
      copyFailed: 'Copy failed',
      pageTitle: 'SCADA Codec Quick Decoder',
      langTitle: 'Switch Language',
      tabIec104: 'IEC 104 / CP56',
      ctaIec104: 'Open Full IEC 104 & CP56Time2a on scadacodec.com ↗',
      iecFrameLabel: 'IEC 104 APDU Hex (starts with 0x68)',
      iecFrameInvalid: 'Invalid IEC 104 frame.',
      iecModeFrame: 'APDU Frame',
      iecModeCp56: 'CP56Time2a',
      iecFormatLabel: 'Frame Format',
      iecApduLen: 'APDU Length',
      iecUCommand: 'U-Frame Command',
      iecSendSeq: 'N(S) Send Seq',
      iecRecvSeq: 'N(R) Recv Seq',
      iecAsduMeta: 'ASDU Metadata',
      iecTypeId: 'TypeID',
      iecDescription: 'Description',
      iecVsq: 'VSQ (SQ / Count)',
      iecCot: 'COT',
      iecOriginator: 'Originator',
      iecCommonAddr: 'Common Address',
      iecObjects: 'Information Objects',
      iecMoreObjects: (n) => `+${n} more objects not shown`,
      iecNoObjects: 'No information objects decoded.',
      cp56InputLabel: '7-Byte CP56Time2a Hex',
      cp56EncodeTitle: 'Encode timestamp → 7-byte hex',
      cp56Date: 'Date',
      cp56Time: 'Time',
      cp56Ms: 'Milliseconds',
      cp56EncodedCopy: 'Copy Hex',
      cp56Invalid: 'Enter exactly 7 bytes (14 hex chars).',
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
      chipNoCrc: '缺 CRC',
      chipClipped: '截短响应',
      modeLabel: '协议模式',
      modeAuto: '自动 (RTU/TCP)',
      modeRtu: '强制 RTU',
      modeTcp: '强制 TCP',
      dirLabel: '方向',
      dirAuto: '自动',
      dirReq: '请求',
      dirResp: '响应',
      crcMissingPill: 'RTU · 缺 CRC',
      crcBadPill: (got, exp) => `RTU · CRC ✗ (${got} vs ${exp})`,
      rtuDiagTitle: 'RTU CRC 校验失败 — 帧长度诊断',
      rtuDiagShort: (n) => `少 ${n} 字节`,
      rtuDiagExtra: (n) => `末尾多出 ${n} 个杂字节`,
      rtuDiagOk: '长度完全匹配',
      received: '实收',
      expected: '预期',
      declaredByteCount: '声明 Byte Count',
      rtuDiagShortText:
        '实收长度与声明/预期长度不符。优先排查 RTU 帧间隔（t3.5）、主站按长截断，或 RS-485 DE/RE 方向切换时序。',
      rtuDiagExtraText:
        '帧长度超出预期。检查末尾是否混入上一帧/下一帧残留字节，或响应 Byte Count 是否错误。',
      rtuDiagOkText:
        '帧长度完整。优先排查总线干扰、缺失 120 Ω 终端电阻或 fail-safe 偏置电阻。关键提示：若每次轮询都在同一位置复现完全相同的坏 CRC 字节，则仍应怀疑确定性的末位停止位 / DE/RE（TXE vs TC）截断，而非随机噪声。',
      possibleClipped: (received, expected) =>
        `Auto Dir 将这条 ${received} 字节帧按请求帧解析；若它实际是从站响应且 Byte Count = ${expected - 5}（完整应为 ${expected} 字节），请切换 Dir → Response 检查末尾是否被截掉 ${expected - received} 字节。`,
      registersTitle: '解码后的 16 位寄存器',
      thReg: '寄存器',
      thHex: 'Hex',
      thUint: '无符号',
      thInt: '有符号',
      coilsTitle: '解码后的线圈 / 离散输入',
      coilsMore: (n) => `其余 ${n} 位未显示`,
      guideLink: '查看完整排错指南 →',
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
      opcuaGuide: '查看完整排错指南 →',
      copyJson: '复制 JSON',
      copied: '已复制',
      copyFailed: '复制失败',
      pageTitle: 'SCADA Codec 工控协议离线解码器',
      langTitle: '切换语言',
      tabIec104: 'IEC 104 / 时标',
      ctaIec104: '前往 scadacodec.com 查看完整 IEC 104 与 CP56Time2a 解析 ↗',
      iecFrameLabel: 'IEC 104 APDU 报文（以 0x68 开头）',
      iecFrameInvalid: 'IEC 104 报文无效。',
      iecModeFrame: 'APDU 报文',
      iecModeCp56: 'CP56Time2a',
      iecFormatLabel: '帧格式',
      iecApduLen: 'APDU 长度',
      iecUCommand: 'U 帧控制命令',
      iecSendSeq: '发送序号 N(S)',
      iecRecvSeq: '接收序号 N(R)',
      iecAsduMeta: 'ASDU 元数据',
      iecTypeId: 'TypeID',
      iecDescription: '类型含义',
      iecVsq: 'VSQ (SQ / 数量)',
      iecCot: '传送原因 COT',
      iecOriginator: '源发地址',
      iecCommonAddr: '公共地址 CA',
      iecObjects: '信息体列表',
      iecMoreObjects: (n) => `其余 ${n} 个信息体未显示`,
      iecNoObjects: '未解析到信息体。',
      cp56InputLabel: '7 字节 CP56Time2a Hex',
      cp56EncodeTitle: '日期时间 → 7 字节 Hex 编码',
      cp56Date: '日期',
      cp56Time: '时间',
      cp56Ms: '毫秒',
      cp56EncodedCopy: '复制 Hex',
      cp56Invalid: '请输入正好 7 字节（14 个十六进制字符）。',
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
  let lastOpcuaResult = null;
  let lastModbusResult = null;
  let lastIecResult = null;
  let lastCp56Encoded = '';
  let iecMode = 'frame';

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
    document.title = t.pageTitle;
    langToggle.title = t.langTitle;
    document.getElementById('brand-sub').textContent = t.brandSub;
    document.getElementById('badge-offline').textContent = t.badgeOffline;
    langToggle.textContent = t.langSwitch;
    document.getElementById('copy-opcua').textContent = t.copyJson;
    document.getElementById('copy-modbus').textContent = t.copyJson;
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
    document.getElementById('chip-nocrc').textContent = t.chipNoCrc;
    document.getElementById('chip-clip').textContent = t.chipClipped;
    document.getElementById('modbus-mode-label').textContent = t.modeLabel;
    document.getElementById('modbus-mode-auto').textContent = t.modeAuto;
    document.getElementById('modbus-mode-rtu').textContent = t.modeRtu;
    document.getElementById('modbus-mode-tcp').textContent = t.modeTcp;
    document.getElementById('modbus-dir-label').textContent = t.dirLabel;
    document.getElementById('modbus-dir-auto').textContent = t.dirAuto;
    document.getElementById('modbus-dir-req').textContent = t.dirReq;
    document.getElementById('modbus-dir-resp').textContent = t.dirResp;
    document.getElementById('tab-iec104').textContent = t.tabIec104;
    document.getElementById('iec-mode-frame').textContent = t.iecModeFrame;
    document.getElementById('iec-mode-cp56').textContent = t.iecModeCp56;
    document.getElementById('iec-frame-label').textContent = t.iecFrameLabel;
    document.getElementById('cp56-input-label').textContent = t.cp56InputLabel;
    document.getElementById('cp56-encode-title').textContent = t.cp56EncodeTitle;
    document.getElementById('cp56-date-label').textContent = t.cp56Date;
    document.getElementById('cp56-time-label').textContent = t.cp56Time;
    document.getElementById('cp56-ms-label').textContent = t.cp56Ms;
    document.getElementById('copy-iec').textContent = t.copyJson;
    document.getElementById('copy-cp56').textContent = t.cp56EncodedCopy;
    document.getElementById('footer-tip').innerHTML = t.footerTip;
  }

  function updateFooterLink() {
    const t = UI[lang];
    if (activeTab === 'opcua') {
      openFullLink.href = L.buildOpcUaToolUrl(lang, opcuaInput.value.trim());
      openFullLink.textContent = t.ctaOpcUa;
    } else if (activeTab === 'modbus') {
      openFullLink.href = L.buildModbusToolUrl(lang, modbusInput.value.trim());
      openFullLink.textContent = t.ctaModbus;
    } else if (activeTab === 'iec104') {
      const iecValue = iecMode === 'frame' ? document.getElementById('iec-input').value.trim() : '';
      openFullLink.href = L.buildIec104ToolUrl(lang, iecValue);
      openFullLink.textContent = t.ctaIec104;
    } else {
      openFullLink.href = L.SITE_ORIGIN + '/';
      openFullLink.textContent = t.ctaOpcUa;
    }
  }

  function renderOpcUa() {
    const t = UI[lang];
    const raw = opcuaInput.value.trim();
    updateFooterLink();

    const parsed = D.parseOpcUaInput(raw);
    if (parsed === null) {
      lastOpcuaResult = null;
      opcuaResult.innerHTML = `<div class="err-msg">${esc(t.opcuaErr)}</div>`;
      return;
    }

    const res = D.decodeOpcUaStatusCode(parsed);
    lastOpcuaResult = res;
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
      const guide = res.matched.slug
        ? `<a class="guide-link" href="${esc(L.buildOpcUaGuideUrl(lang, res.matched.slug))}" target="_blank" rel="noopener noreferrer">${esc(t.opcuaGuide)}</a>`
        : '';
      detailHtml = `<div class="desc">${esc(desc)}</div>${
        fix ? `<div class="fix"><strong>${esc(t.fixPrefix)}</strong> ${esc(fix)}</div>` : ''
      }${guide}`;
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

  function renderRtuDiagnostic(diag, t) {
    const diff = diag.expectedLength - diag.receivedLength;
    const isShort = diag.status === 'short';
    const isExtra = diag.status === 'extra';
    const diffLabel = isShort
      ? t.rtuDiagShort(diff)
      : isExtra
      ? t.rtuDiagExtra(Math.abs(diff))
      : t.rtuDiagOk;
    const text = isShort ? t.rtuDiagShortText : isExtra ? t.rtuDiagExtraText : t.rtuDiagOkText;
    return `
      <div class="diag-box">
        <div class="diag-title">${esc(t.rtuDiagTitle)} <span class="pill ${isShort || isExtra ? 'pill-bad' : 'pill-warn'}">${esc(diffLabel)}</span></div>
        <div class="diag-row">
          <span>${esc(t.received)}: <strong>${esc(diag.receivedLength)}</strong> B</span>
          <span>${esc(t.expected)}: <strong>${esc(diag.expectedLength)}</strong> B</span>
          ${diag.declaredByteCount !== undefined ? `<span>${esc(t.declaredByteCount)} = <strong>${esc(diag.declaredByteCount)}</strong></span>` : ''}
        </div>
        <div class="diag-text">${esc(text)}</div>
        ${diag.possibleClippedResponseExpectedLength !== undefined ? `<div class="diag-text">${esc(t.possibleClipped(diag.receivedLength, diag.possibleClippedResponseExpectedLength))}</div>` : ''}
      </div>
    `;
  }

  function renderRegisters(registers, t) {
    return `
      <div class="sub-title">${esc(t.registersTitle)}</div>
      <table class="table mono">
        <thead>
          <tr><th>${esc(t.thReg)}</th><th>${esc(t.thHex)}</th><th>${esc(t.thUint)}</th><th>${esc(t.thInt)}</th></tr>
        </thead>
        <tbody>
          ${registers
            .map(
              (r) =>
                `<tr><td>${esc(r.index)}</td><td>${esc(r.hex)}</td><td>${esc(r.uint16)}</td><td>${esc(r.int16)}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    `;
  }

  function renderCoils(coils, t) {
    const shown = coils.slice(0, 32);
    const grid = shown
      .map(
        (val, idx) =>
          `<div class="coil-cell${val ? ' on' : ''}" title="Bit ${idx}">${idx}:${val ? '1' : '0'}</div>`
      )
      .join('');
    return `
      <div class="sub-title">${esc(t.coilsTitle)}</div>
      <div class="coil-grid">${grid}</div>
      ${coils.length > 32 ? `<div class="tip">${esc(t.coilsMore(coils.length - 32))}</div>` : ''}
    `;
  }

  function renderModbus() {
    const t = UI[lang];
    const raw = modbusInput.value.trim();
    const modeEl = document.getElementById('modbus-mode');
    const dirEl = document.getElementById('modbus-dir');
    updateFooterLink();

    const res = D.inspectModbusQuick(raw, modeEl.value, dirEl.value);
    if (!res.valid) {
      lastModbusResult = null;
      modbusResult.innerHTML = `<div class="err-msg">${esc(t.modbusErr)}</div>`;
      return;
    }
    lastModbusResult = res;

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

    const rawFc = res.isException ? 0x80 | res.functionCode : res.functionCode;
    const fcHex = '0x' + rawFc.toString(16).toUpperCase().padStart(2, '0');
    const fcName = lang === 'zh' ? res.functionNameZh : res.functionNameEn;
    const crcPill =
      res.protocol === 'TCP'
        ? '<span class="pill pill-good">Modbus TCP</span>'
        : res.crcMissing
        ? `<span class="pill pill-warn">${esc(t.crcMissingPill)}</span>`
        : res.crcValid
        ? '<span class="pill pill-good">RTU · CRC ✓</span>'
        : `<span class="pill pill-bad">${esc(t.crcBadPill(res.crcReceivedHex || '—', res.crcExpectedHex || '—'))}</span>`;

    const sections = [];
    if (res.isException) {
      const ex = D.MODBUS_EXCEPTIONS[res.exceptionCode];
      const exName = lang === 'zh' ? res.exceptionNameZh : res.exceptionNameEn;
      const exFix = lang === 'zh' ? res.exceptionFixZh : res.exceptionFixEn;
      const codeHex =
        res.exceptionCode !== undefined
          ? '0x' + res.exceptionCode.toString(16).toUpperCase().padStart(2, '0')
          : '';
      const guide =
        ex && ex.slug
          ? `<a class="guide-link" href="${esc(L.buildModbusExceptionGuideUrl(lang, ex.slug))}" target="_blank" rel="noopener noreferrer">${esc(t.guideLink)}</a>`
          : '';
      sections.push(`
        <div class="desc"><strong>${esc(t.excPrefix)} ${esc(codeHex)} — ${esc(exName || '')}</strong></div>
        <div class="fix"><strong>${esc(t.fixPrefix)}</strong> ${esc(exFix || '')}</div>
        ${guide}
      `);
    }
    if (res.rtuCrcDiagnostic) sections.push(renderRtuDiagnostic(res.rtuCrcDiagnostic, t));
    if (res.crcMissing && res.crcIfAppended) {
      sections.push(`<div class="desc">${t.appendCrcHint(esc(res.crcIfAppended))}</div>`);
    }
    if (res.registers && res.registers.length) sections.push(renderRegisters(res.registers, t));
    if (res.coils && res.coils.length) sections.push(renderCoils(res.coils, t));
    if (res.floats) {
      sections.push(`<div class="sub-title">${esc(t.floatTitle)}</div>${renderFloatTable(res.floats)}`);
    }
    if (!sections.length) {
      sections.push(`<div class="desc">${t.validFrameHint(esc(res.protocol), esc(res.bytes.length))}</div>`);
    }

    modbusResult.innerHTML = `
      <div class="row-top">
        <div class="sym-name mono">Unit #${esc(res.unitId)} · FC ${esc(fcHex)}${fcName ? ` · ${esc(fcName)}` : ''}</div>
        ${crcPill}
      </div>
      ${sections.join('')}
    `;
  }

  function renderIecFrame() {
    const t = UI[lang];
    const raw = document.getElementById('iec-input').value.trim();
    const res = I.decodeIec104Frame(raw);
    const el = document.getElementById('iec-result');
    if (!res.valid) {
      lastIecResult = null;
      el.innerHTML = `<div class="err-msg">${esc(res.error || t.iecFrameInvalid)}</div>`;
      return;
    }
    lastIecResult = res;

    const lines = [];
    lines.push(`<div class="kv-line"><span class="k">${esc(t.iecFormatLabel)}</span><span class="v mono">${esc(res.format)}-Format</span></div>`);
    lines.push(`<div class="kv-line"><span class="k">${esc(t.iecApduLen)}</span><span class="v mono">${esc(res.apduLength)} B</span></div>`);
    if (res.uCommand) lines.push(`<div class="kv-line"><span class="k">${esc(t.iecUCommand)}</span><span class="v mono">${esc(res.uCommand)}</span></div>`);
    if (res.sendSeq !== undefined) lines.push(`<div class="kv-line"><span class="k">${esc(t.iecSendSeq)}</span><span class="v mono">${esc(res.sendSeq)}</span></div>`);
    if (res.recvSeq !== undefined) lines.push(`<div class="kv-line"><span class="k">${esc(t.iecRecvSeq)}</span><span class="v mono">${esc(res.recvSeq)}</span></div>`);

    let html = `<div class="row-top"><div class="sym-name mono">${esc(res.format)}-Frame</div><span class="pill ${res.format === 'I' ? 'pill-good' : res.format === 'S' ? 'pill-uncertain' : 'pill-reserved'}">${esc(res.format)}</span></div><div>${lines.join('')}</div>`;

    if (res.asdu) {
      const a = res.asdu;
      const desc = lang === 'zh' ? a.typeDescZh : a.typeDescEn;
      const cotName = lang === 'zh' ? a.cotNameZh : a.cotNameEn;
      html += `<div class="sub-title">${esc(t.iecAsduMeta)}</div><div>
        <div class="kv-line"><span class="k">${esc(t.iecTypeId)}</span><span class="v mono">${esc(a.typeId)} · ${esc(a.typeName)}</span></div>
        <div class="kv-line"><span class="k">${esc(t.iecDescription)}</span><span class="v">${esc(desc)}</span></div>
        <div class="kv-line"><span class="k">${esc(t.iecVsq)}</span><span class="v mono">SQ=${a.isSequence ? 1 : 0}, Count=${a.objectCount}</span></div>
        <div class="kv-line"><span class="k">${esc(t.iecCot)}</span><span class="v">${esc(a.cot)} — ${esc(cotName)}${a.cotNegative ? ' · P/N=1 (Neg)' : ''}${a.cotTest ? ' · T=1 (Test)' : ''}</span></div>
        <div class="kv-line"><span class="k">${esc(t.iecOriginator)}</span><span class="v mono">${esc(a.originatorAddress)}</span></div>
        <div class="kv-line"><span class="k">${esc(t.iecCommonAddr)}</span><span class="v mono">${esc(a.commonAddress)}</span></div>
      </div>`;
      const objs = a.objects || [];
      html += `<div class="sub-title">${esc(t.iecObjects)} (${objs.length})</div>`;
      if (!objs.length) {
        html += `<div class="desc">${esc(t.iecNoObjects)}</div>`;
      } else {
        const shown = objs.slice(0, 12);
        html += `<div class="obj-list">${shown
          .map(
            (o) =>
              `<div class="obj-row"><span class="obj-ioa">IOA ${esc(o.ioa)}</span><span class="obj-value">${esc(o.value)}</span>${
                o.quality ? `<span>Q:${esc(o.quality)}</span>` : ''
              }${o.timestamp ? `<span>${esc(o.timestamp)}</span>` : ''}<span class="obj-meta">${esc(o.rawHex)}</span></div>`
          )
          .join('')}</div>`;
        if (objs.length > 12) html += `<div class="tip">${esc(t.iecMoreObjects(objs.length - 12))}</div>`;
      }
    }
    el.innerHTML = html;
  }

  function renderCp56() {
    const t = UI[lang];
    const raw = document.getElementById('cp56-input').value.trim();
    const cp = I.decodeCp56Time2a(raw);
    const el = document.getElementById('cp56-result');
    if (!cp.valid) {
      el.innerHTML = `<div class="err-msg">${esc(cp.error || t.cp56Invalid)}</div>`;
    } else {
      const rows = (cp.segments || [])
        .map((s) => `<div class="kv-line"><span class="k">${esc(s.label)}</span><span class="v mono">${esc(s.value)}</span></div>`)
        .join('');
      el.innerHTML = `<div class="row-top"><div class="sym-name mono">${esc(cp.isoString)}</div><span class="pill ${cp.invalidFlag ? 'pill-bad' : 'pill-good'}">IV=${cp.invalidFlag ? '1' : '0'}</span><span class="pill pill-uncertain">SU=${cp.summerTime ? '1' : '0'}</span></div><div>${rows}</div>`;
    }

    const dateEl = document.getElementById('cp56-date');
    const timeEl = document.getElementById('cp56-time');
    const msEl = document.getElementById('cp56-ms');
    const [y, m, d] = (dateEl.value || '2026-12-23').split('-').map(Number);
    const [hh, mm, ss] = (timeEl.value || '10:30:45').split(':').map(Number);
    const jsDate = new Date(y || 2026, (m || 1) - 1, d || 1);
    const dow = jsDate.getDay() === 0 ? 7 : jsDate.getDay();
    const encoded = I.encodeCp56Time2a({
      year: y || 2026,
      month: m || 1,
      day: d || 1,
      hours: hh || 0,
      minutes: mm || 0,
      seconds: ss || 0,
      milliseconds: Number(msEl.value) || 0,
      dayOfWeek: dow,
      invalidFlag: document.getElementById('cp56-iv').checked,
      summerTime: document.getElementById('cp56-su').checked,
    });
    lastCp56Encoded = encoded.hex;
    document.getElementById('cp56-encoded').textContent = encoded.hex;
  }

  function renderIec() {
    updateFooterLink();
    renderIecFrame();
    renderCp56();
  }

  function renderAll() {
    applyStaticText();
    renderOpcUa();
    renderModbus();
    renderIec();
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
      document.querySelectorAll('.panel').forEach((panel) => {
        panel.classList.toggle('active', panel.id === `panel-${activeTab}`);
      });
      updateFooterLink();
    });
  });

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const delta = event.key === 'ArrowRight' ? 1 : -1;
      const next = tabBtns[(idx + delta + tabBtns.length) % tabBtns.length];
      next.click();
      next.focus();
    });
  });

  async function copyText(btn, text, resetLabel) {
    const t = UI[lang];
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        if (!ok) throw new Error('copy failed');
      }
      btn.textContent = t.copied;
    } catch (_) {
      btn.textContent = t.copyFailed;
    }
    setTimeout(() => {
      btn.textContent = resetLabel;
    }, 1400);
  }

  function copyResult(btn, result) {
    if (!result) return;
    copyText(btn, JSON.stringify(result, null, 2), UI[lang].copyJson);
  }

  document.getElementById('copy-opcua').addEventListener('click', (event) => {
    copyResult(event.currentTarget, lastOpcuaResult);
  });
  document.getElementById('copy-modbus').addEventListener('click', (event) => {
    copyResult(event.currentTarget, lastModbusResult);
  });
  document.getElementById('copy-iec').addEventListener('click', (event) => {
    copyResult(event.currentTarget, lastIecResult);
  });
  document.getElementById('copy-cp56').addEventListener('click', (event) => {
    if (!lastCp56Encoded) return;
    copyText(event.currentTarget, lastCp56Encoded, UI[lang].cp56EncodedCopy);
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

  document.querySelectorAll('[data-iec]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.getElementById('iec-input').value = chip.dataset.iec;
      renderIec();
    });
  });

  document.querySelectorAll('[data-iec-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      iecMode = btn.dataset.iecMode;
      document.querySelectorAll('[data-iec-mode]').forEach((b) => {
        const current = b.dataset.iecMode === iecMode;
        b.classList.toggle('active', current);
        b.setAttribute('aria-pressed', String(current));
      });
      document.getElementById('iec-frame-view').hidden = iecMode !== 'frame';
      document.getElementById('iec-cp56-view').hidden = iecMode !== 'cp56';
      renderIec();
    });
  });

  opcuaInput.addEventListener('input', renderOpcUa);
  modbusInput.addEventListener('input', renderModbus);
  document.getElementById('modbus-mode').addEventListener('change', renderModbus);
  document.getElementById('modbus-dir').addEventListener('change', renderModbus);
  document.getElementById('iec-input').addEventListener('input', renderIec);
  ['cp56-input', 'cp56-date', 'cp56-time', 'cp56-ms', 'cp56-iv', 'cp56-su'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderCp56);
  });

  renderAll();
})();
