'use strict';

(function () {
  const D = window.ScadaDecoders;
  const L = window.ScadaSiteLinks;
  const I = window.ScadaIec104;
  const A = window.ScadaAnalog420;
  const R = window.ScadaRs485;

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
      tabAnalog: '4–20 mA',
      tabRs485: 'RS-485 Timing',
      ctaAnalog420: 'Open Full 4–20 mA Scaling & NAMUR NE43 on scadacodec.com ↗',
      ctaRs485: 'Open Full RS-485 Timing & Gateway Timeout Calculator on scadacodec.com ↗',
      analogPresetLabel: 'PLC Raw Count Preset',
      analogCustomPreset: 'Custom Raw Range',
      analogRawMin: 'Raw Min',
      analogRawMax: 'Raw Max',
      analogEuMin: 'EU Min',
      analogEuMax: 'EU Max',
      analogEuUnit: 'Unit',
      analogSourceLabel: 'Input From',
      analogSourceSignal: 'Loop Signal',
      analogSourcePercent: 'Span %',
      analogSourceRaw: 'Raw Count',
      analogSourceEu: 'Engineering',
      analogValueLabel: 'Value',
      analogResultTitle: 'Scaling Result',
      analogSignal: 'Loop Signal',
      analogPercent: 'Span Percent',
      analogRaw: 'Raw PLC Count',
      analogEu: 'Engineering',
      analogCodeTitle: 'Generated Scaling Code',
      copyCode: 'Copy Code',
      rs485PresetLabel: 'Field Preset',
      rs485CustomPreset: 'Custom',
      rs485Baud: 'Baud Rate',
      rs485Framing: 'Framing',
      rs485Req: 'Request Bytes',
      rs485Resp: 'Response Bytes',
      rs485Turn: 'Turnaround (ms)',
      rs485Slaves: 'Slaves on Bus',
      rs485Char: 'Char Time',
      rs485T15: 't1.5 Max Gap',
      rs485T35: 't3.5 Min Silence',
      rs485RoundTrip: 'Single Round-Trip',
      rs485BusCycle: 'Full Bus Scan Cycle',
      rs485MaxPoll: 'Max Poll Rate',
      rs485GatewayTimeout: 'Recommended Gateway Serial Timeout',
      rs485TcpTimeout: 'Recommended TCP Port 502 Master Timeout',
      rs485N81Note:
        'Non-standard 8N1 framing: Modbus over Serial Line V1.02 requires 8N2 (11 bits/char) when parity is None, but many field devices default to 8N1 (10 bits/char).',
    },
    zh: {
      brandSub: '工控协议离线速查解码器',
      badgeOffline: '100% 本地',
      langSwitch: 'DE',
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
      tabAnalog: '4–20 mA',
      tabRs485: 'RS-485 时序',
      ctaAnalog420: '前往 scadacodec.com 查看完整 4–20 mA 换算与 NAMUR NE43 ↗',
      ctaRs485: '前往 scadacodec.com 查看完整 RS-485 时序与网关超时计算 ↗',
      analogPresetLabel: 'PLC 模拟量量程预设',
      analogCustomPreset: '自定义量程',
      analogRawMin: '原始最小值',
      analogRawMax: '原始最大值',
      analogEuMin: '工程量下限',
      analogEuMax: '工程量上限',
      analogEuUnit: '单位',
      analogSourceLabel: '输入来源',
      analogSourceSignal: '电流/电压信号',
      analogSourcePercent: '量程百分比',
      analogSourceRaw: 'PLC 原始码值',
      analogSourceEu: '工程物理量',
      analogValueLabel: '数值',
      analogResultTitle: '换算结果',
      analogSignal: '现场信号',
      analogPercent: '量程百分比',
      analogRaw: 'PLC 原始码值',
      analogEu: '工程量',
      analogCodeTitle: '生成 PLC / 后端换算代码',
      copyCode: '复制代码',
      rs485PresetLabel: '现场预设',
      rs485CustomPreset: '自定义',
      rs485Baud: '波特率',
      rs485Framing: '帧格式',
      rs485Req: '请求字节',
      rs485Resp: '响应字节',
      rs485Turn: '从站应答 (ms)',
      rs485Slaves: '总线从站数',
      rs485Char: '单字符时间',
      rs485T15: 't1.5 最大字符间隔',
      rs485T35: 't3.5 最小帧间静默',
      rs485RoundTrip: '单次往返耗时',
      rs485BusCycle: '整总线扫描周期',
      rs485MaxPoll: '单从站最大轮询频率',
      rs485GatewayTimeout: '推荐网关串口超时',
      rs485TcpTimeout: '推荐 TCP Port 502 主站超时',
      rs485N81Note:
        '8N1 为现场常见的非标简配（10 bits/char）。Modbus over Serial Line V1.02 规定无校验时应配 2 位停止位（8N2，11 bits/char）；请务必与设备实际参数保持一致。',
    },
    de: {
      brandSub: 'Offline-Protokoll-Schnelldecoder',
      badgeOffline: '100 % lokal',
      langSwitch: 'EN',
      tabOpcUa: 'OPC UA StatusCode',
      tabModbus: 'Modbus Float32 / CRC',
      opcuaLabel: 'Hex, negative Int32 oder symbolischer Name',
      opcuaPlaceholder: 'z. B. 0x80340000, -2144075776, Bad_Timeout',
      modbusLabel: '4-Byte-Float-Hex oder Modbus-RTU/TCP-Frame',
      modbusPlaceholder: 'z. B. 80 00 43 66 oder 01 03 00 00 00 02 C4 0B',
      chipOverflow: 'Überlauf',
      chipFloat: 'Float 230,5',
      chipCrc: 'RTU CRC ✓',
      chipExc: 'Exc 0x0B',
      chipResp: 'Resp+Float',
      chipNoCrc: 'Kein CRC',
      chipClipped: 'Abgeschnitten',
      modeLabel: 'Protokoll',
      modeAuto: 'Auto (RTU/TCP)',
      modeRtu: 'RTU erzwingen',
      modeTcp: 'TCP erzwingen',
      dirLabel: 'Richtung',
      dirAuto: 'Auto',
      dirReq: 'Anfrage',
      dirResp: 'Antwort',
      crcMissingPill: 'RTU · CRC fehlt',
      crcBadPill: (got, exp) => `RTU · CRC ✗ (${got} vs. ${exp})`,
      rtuDiagTitle: 'RTU-CRC fehlgeschlagen – Frame-Längen-Diagnose',
      rtuDiagShort: (n) => `um ${n} Byte zu kurz`,
      rtuDiagExtra: (n) => `${n} Byte(s) zu viel am Ende`,
      rtuDiagOk: 'Länge exakt passend',
      received: 'Empfangen',
      expected: 'Erwartet',
      declaredByteCount: 'Deklarierter Byte Count',
      rtuDiagShortText:
        'Die empfangene Länge weicht von der deklarierten/erwarteten Länge ab. Prüfen Sie zuerst das RTU-Frame-Timing (t3.5), Abschneiden durch den Master oder die RS-485-DE/RE-Umschaltzeit.',
      rtuDiagExtraText:
        'Frame ist länger als erwartet. Prüfen Sie auf Restbytes der vorherigen/nächsten Framebytes oder einen falschen Antwort-Byte-Count.',
      rtuDiagOkText:
        'Die Frame-Länge ist vollständig. Prüfen Sie zuerst Busstörungen, fehlende 120-Ω-Abschlusswiderstände oder Fail-Safe-Bias-Widerstände. Wichtig: Wenn jede Abfrage exakt dieselben defekten CRC-Bytes an derselben Stelle reproduziert, ist eher eine deterministische Abschneidung des letzten Stoppbits / DE/RE (TXE vs. TC) als Zufallsrauschen zu vermuten.',
      possibleClipped: (received, expected) =>
        `Auto Dir hat diesen ${received}-Byte-Frame als Anfrage gewertet; falls es eine Slave-Antwort mit Byte Count = ${expected - 5} ist (erwartet ${expected} Bytes), wechseln Sie Dir → Response, um den ${expected - received}-Byte-Schlussabschnitt zu prüfen.`,
      registersTitle: 'Dekodierte 16-Bit-Register',
      thReg: 'Reg',
      thHex: 'Hex',
      thUint: 'UInt16',
      thInt: 'Int16',
      coilsTitle: 'Dekodierte Spulen / diskrete Eingänge',
      coilsMore: (n) => `+${n} weitere Bits nicht angezeigt`,
      guideLink: 'Vollständige Fehlerbehebung →',
      opcuaErr:
        'Bitte 32-Bit-Hex (0x80340000), vorzeichenbehafteten Int32 (-2144075776) oder symbolischen Namen (Bad_NodeIdUnknown) eingeben.',
      modbusErr:
        'Bitte Hex-Bytes mit gerader Länge eingeben (z. B. 80 00 43 66 oder 01 03 00 00 00 02 C4 0B).',
      hexLabel: 'Hex (UInt32)',
      signedLabel: 'Signed Int32 (.NET/Java)',
      fixPrefix: 'Lösung:',
      unknownOpcUa: (baseHex) =>
        `Basis-StatusCode <span class="mono">${baseHex}</span>. Klicken Sie unten, um alle 32 Bit auf scadacodec.com visuell zu prüfen.`,
      floatTitle: 'IEEE 754 Float32 (4 Byte-Reihenfolgen)',
      fourBytes: '4 Bytes',
      thOrder: 'Reihenfolge',
      thFloat: 'Float32',
      excPrefix: 'Ausnahme',
      appendCrcHint: (crc) =>
        `Falls Ihre Eingabe noch kein CRC enthält, hängen Sie CRC-16 in Wire-Reihenfolge an: <strong class="mono">${crc}</strong>.`,
      validFrameHint: (proto, n) =>
        `Gültiger ${proto}-Frame (${n} Bytes). Öffnen Sie scadacodec.com unten für die vollständige SVG-Byte-Aufteilung.`,
      ctaOpcUa: 'Vollständige SVG-Bitfeld- & Fix-Anleitung auf scadacodec.com öffnen ↗',
      ctaModbus: 'Vollständigen Modbus-Frame & Code-Snippets auf scadacodec.com öffnen ↗',
      footerTip: 'Tipp: Hex/Fehlercode auf einer Webseite markieren → Rechtsklick → <strong>SCADA Codec</strong>',
      opcuaGuide: 'Vollständige Fix-Anleitung lesen →',
      copyJson: 'JSON kopieren',
      copied: 'Kopiert!',
      copyFailed: 'Kopieren fehlgeschlagen',
      pageTitle: 'SCADA Codec – Protokoll-Schnelldecoder',
      langTitle: 'Sprache wechseln',
      tabIec104: 'IEC 104 / CP56',
      ctaIec104: 'Vollständigen IEC 104- & CP56Time2a-Decoder auf scadacodec.com öffnen ↗',
      iecFrameLabel: 'IEC 104 APDU-Hex (beginnt mit 0x68)',
      iecFrameInvalid: 'Ungültiger IEC 104-Frame.',
      iecModeFrame: 'APDU-Frame',
      iecModeCp56: 'CP56Time2a',
      iecFormatLabel: 'Frame-Format',
      iecApduLen: 'APDU-Länge',
      iecUCommand: 'U-Frame-Befehl',
      iecSendSeq: 'N(S) Sende-Seq',
      iecRecvSeq: 'N(R) Empfangs-Seq',
      iecAsduMeta: 'ASDU-Metadaten',
      iecTypeId: 'TypeID',
      iecDescription: 'Beschreibung',
      iecVsq: 'VSQ (SQ / Anzahl)',
      iecCot: 'COT',
      iecOriginator: 'Ursprungsadresse',
      iecCommonAddr: 'Gemeinschaftsadresse (CA)',
      iecObjects: 'Informationsobjekte',
      iecMoreObjects: (n) => `+${n} weitere Objekte nicht angezeigt`,
      iecNoObjects: 'Keine Informationsobjekte dekodiert.',
      cp56InputLabel: '7-Byte-CP56Time2a-Hex',
      cp56EncodeTitle: 'Zeitstempel → 7-Byte-Hex kodieren',
      cp56Date: 'Datum',
      cp56Time: 'Zeit',
      cp56Ms: 'Millisekunden',
      cp56EncodedCopy: 'Hex kopieren',
      cp56Invalid: 'Bitte genau 7 Bytes (14 Hex-Zeichen) eingeben.',
      tabAnalog: '4–20 mA',
      tabRs485: 'RS-485 Timing',
      ctaAnalog420: 'Vollständige 4–20 mA-Skalierung & NAMUR NE43 auf scadacodec.com öffnen ↗',
      ctaRs485: 'Vollständigen RS-485-Timing- & Gateway-Timeout-Rechner auf scadacodec.com öffnen ↗',
      analogPresetLabel: 'SPS-Rohwert-Preset',
      analogCustomPreset: 'Benutzerdefinierter Rohbereich',
      analogRawMin: 'Raw Min',
      analogRawMax: 'Raw Max',
      analogEuMin: 'EU Min',
      analogEuMax: 'EU Max',
      analogEuUnit: 'Einheit',
      analogSourceLabel: 'Eingabe aus',
      analogSourceSignal: 'Schleifensignal',
      analogSourcePercent: 'Bereichsprozent',
      analogSourceRaw: 'SPS-Rohwert',
      analogSourceEu: 'Messwert',
      analogValueLabel: 'Wert',
      analogResultTitle: 'Skalierungsergebnis',
      analogSignal: 'Schleifensignal',
      analogPercent: 'Bereichsprozent',
      analogRaw: 'SPS-Rohwert',
      analogEu: 'Messwert',
      analogCodeTitle: 'Generierter SPS-/Skalierungscode',
      copyCode: 'Code kopieren',
      rs485PresetLabel: 'Praxis-Presets',
      rs485CustomPreset: 'Benutzerdefiniert',
      rs485Baud: 'Baudrate',
      rs485Framing: 'Frame-Format',
      rs485Req: 'Anfragebytes',
      rs485Resp: 'Antwortbytes',
      rs485Turn: 'Slave-Antwortzeit (ms)',
      rs485Slaves: 'Slaves am Bus',
      rs485Char: 'Zeichenzeit',
      rs485T15: 't1.5 max. Zwischenzeichenabstand',
      rs485T35: 't3.5 min. Frame-Ruhezeit',
      rs485RoundTrip: 'Einzelner Round-Trip',
      rs485BusCycle: 'Vollständiger Bus-Scan-Zyklus',
      rs485MaxPoll: 'Max. Abfragerate (1 Slave)',
      rs485GatewayTimeout: 'Empfohlenes Gateway-Serien-Timeout',
      rs485TcpTimeout: 'Empfohlenes TCP-Port-502-Master-Timeout',
      rs485N81Note:
        'Hinweis zum nicht-normgerechten Frame-Format: 8N1 ist eine im Feld verbreitete nicht-normgerechte Abkürzung (10 Bit/Zeichen). Modbus over Serial Line V1.02 verlangt bei keiner Parität 2 Stoppbits (8N2, 11 Bit/Zeichen); gleichen Sie die Einstellungen immer mit dem Gerät ab.',
    },
  };

  const ANALOG_PRESET_LABELS_DE = {
    siemens: 'Siemens S7-1200 / S7-1500 (0 – 27648)',
    rockwell_ma: 'Allen-Bradley / Rockwell 4–20 mA EU (4000 – 20000)',
    rockwell_16: 'Rockwell / 15-Bit vorzeichenbehaftet (0 – 32767)',
    adc12: '12-Bit-ADC / Kompakt-SPS (0 – 4095)',
    adc16: '16-Bit vorzeichenlos (0 – 65535)',
  };

  const RS485_PRESET_LABELS_DE = {
    'standard-meter': '9600 8E1 Standardzähler',
    'legacy-vfd': '9600 8N1 Alt-Frequenzumrichter',
    'plc-bus': '19200 8E1 SPS-Bus (8 Slaves)',
    'fast-mcu': '115200 8N1 Schneller MCU',
  };

  const NAMUR_LABELS_DE = {
    na: 'NAMUR NE43 gilt für 4–20 mA Stromschleifen',
    wire_break: 'NAMUR NE43 Fehler (≤ 3,6 mA): Drahtbruch / Spannungsausfall',
    under_warning: 'Unterbereichswarnung (3,6 – 3,8 mA)',
    normal: 'Normaler Messbereich (3,8 – 20,5 mA)',
    over_warning: 'Überbereichswarnung (20,5 – 21,0 mA)',
    over_fault: 'NAMUR NE43 Fehler (≥ 21,0 mA): Sensorsättigung / Kurzschluss',
  };

  function detectInitialLang() {
    try {
      const saved = localStorage.getItem('scada_codec_ext_lang');
      if (saved === 'en' || saved === 'zh' || saved === 'de') return saved;
    } catch (_) {}
    const browserLang = (
      (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getUILanguage
        ? chrome.i18n.getUILanguage()
        : navigator.language) || 'en'
    ).toLowerCase();
    if (browserLang.startsWith('zh')) return 'zh';
    if (browserLang.startsWith('de')) return 'de';
    return 'en';
  }

  let lang = detectInitialLang();
  let activeTab = 'opcua';
  let lastOpcuaResult = null;
  let lastModbusResult = null;
  let lastIecResult = null;
  let lastCp56Encoded = '';
  let iecMode = 'frame';
  let analogCodeLang = 'scl';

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

  function numOr(id, fallback) {
    const el = document.getElementById(id);
    if (!el || el.value.trim() === '') return fallback;
    const value = Number(el.value);
    return Number.isFinite(value) ? value : fallback;
  }

  function fmt(value, digits) {
    return Number.isFinite(value) ? value.toFixed(digits) : '—';
  }

  function populateAnalogPresets() {
    const t = UI[lang];
    const sel = document.getElementById('analog-preset');
    const current = sel.value;
    const label = (p) =>
      lang === 'zh' ? p.labelZh : lang === 'de' ? ANALOG_PRESET_LABELS_DE[p.id] || p.labelEn : p.labelEn;
    sel.innerHTML =
      A.PLC_PRESETS.map((p) => `<option value="${esc(p.id)}">${esc(label(p))}</option>`).join('') +
      `<option value="custom">${esc(t.analogCustomPreset)}</option>`;
    if (current && Array.from(sel.options).some((o) => o.value === current)) sel.value = current;
  }

  function populateRs485Presets() {
    const t = UI[lang];
    const sel = document.getElementById('rs485-preset');
    const current = sel.value;
    const label = (p) =>
      lang === 'zh' ? p.labelZh : lang === 'de' ? RS485_PRESET_LABELS_DE[p.id] || p.labelEn : p.labelEn;
    sel.innerHTML =
      R.RS485_PRESETS.map((p) => `<option value="${esc(p.id)}">${esc(label(p))}</option>`).join('') +
      `<option value="custom">${esc(t.rs485CustomPreset)}</option>`;
    if (current && Array.from(sel.options).some((o) => o.value === current)) sel.value = current;
  }

  function applyStaticText() {
    const t = UI[lang];
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang === 'de' ? 'de' : 'en';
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
    document.getElementById('tab-analog').textContent = t.tabAnalog;
    document.getElementById('tab-rs485').textContent = t.tabRs485;
    document.getElementById('analog-preset-label').textContent = t.analogPresetLabel;
    document.getElementById('analog-raw-min-label').textContent = t.analogRawMin;
    document.getElementById('analog-raw-max-label').textContent = t.analogRawMax;
    document.getElementById('analog-eu-min-label').textContent = t.analogEuMin;
    document.getElementById('analog-eu-max-label').textContent = t.analogEuMax;
    document.getElementById('analog-eu-unit-label').textContent = t.analogEuUnit;
    document.getElementById('analog-source-label').textContent = t.analogSourceLabel;
    document.getElementById('analog-source-signal').textContent = t.analogSourceSignal;
    document.getElementById('analog-source-percent').textContent = t.analogSourcePercent;
    document.getElementById('analog-source-raw').textContent = t.analogSourceRaw;
    document.getElementById('analog-source-eu').textContent = t.analogSourceEu;
    document.getElementById('analog-value-label').textContent = t.analogValueLabel;
    document.getElementById('analog-code-title').textContent = t.analogCodeTitle;
    document.getElementById('copy-analog-code').textContent = t.copyCode;
    document.getElementById('rs485-preset-label').textContent = t.rs485PresetLabel;
    document.getElementById('rs485-baud-label').textContent = t.rs485Baud;
    document.getElementById('rs485-framing-label').textContent = t.rs485Framing;
    document.getElementById('rs485-req-label').textContent = t.rs485Req;
    document.getElementById('rs485-resp-label').textContent = t.rs485Resp;
    document.getElementById('rs485-turn-label').textContent = t.rs485Turn;
    document.getElementById('rs485-slaves-label').textContent = t.rs485Slaves;
    populateAnalogPresets();
    populateRs485Presets();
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
    } else if (activeTab === 'analog') {
      openFullLink.href = L.buildAnalog420ToolUrl(lang);
      openFullLink.textContent = t.ctaAnalog420;
    } else if (activeTab === 'rs485') {
      openFullLink.href = L.buildRs485ToolUrl(lang);
      openFullLink.textContent = t.ctaRs485;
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

  function renderAnalog() {
    const t = UI[lang];
    const activeMode = document.querySelector('[data-analog-mode].active');
    const mode = activeMode ? activeMode.dataset.analogMode : '4-20mA';
    const cfg = {
      mode,
      rawMin: numOr('analog-raw-min', 0),
      rawMax: numOr('analog-raw-max', 27648),
      euMin: numOr('analog-eu-min', 0),
      euMax: numOr('analog-eu-max', 10),
      euUnit: document.getElementById('analog-eu-unit').value || '',
    };
    const source = document.getElementById('analog-source').value;
    const value = numOr('analog-value', 0);
    let res;
    if (source === 'percent') res = A.scaleFromPercent(cfg, value);
    else if (source === 'raw') res = A.scaleFromRaw(cfg, value);
    else if (source === 'eu') res = A.scaleFromEu(cfg, value);
    else res = A.scaleFromSignal(cfg, value);

    const namurLabel =
      lang === 'zh'
        ? res.namurLabelZh
        : lang === 'de'
        ? NAMUR_LABELS_DE[res.namurStatus] || res.namurLabelEn
        : res.namurLabelEn;
    const pillClass =
      res.namurStatus === 'wire_break' || res.namurStatus === 'over_fault'
        ? 'pill-bad'
        : res.namurStatus === 'under_warning' || res.namurStatus === 'over_warning'
        ? 'pill-uncertain'
        : res.namurStatus === 'normal'
        ? 'pill-good'
        : 'pill-reserved';
    document.getElementById('analog-result').innerHTML = `
      <div class="row-top">
        <div class="sym-name">${esc(t.analogResultTitle)}</div>
        <span class="pill ${pillClass}">${esc(namurLabel)}</span>
      </div>
      <div class="kv-grid">
        <div class="kv"><div class="kv-k">${esc(t.analogSignal)}</div><div class="kv-v mono">${esc(fmt(res.signal, 3))} ${esc(res.signalUnit)}</div></div>
        <div class="kv"><div class="kv-k">${esc(t.analogPercent)}</div><div class="kv-v mono">${esc(fmt(res.percent, 2))} %</div></div>
        <div class="kv"><div class="kv-k">${esc(t.analogRaw)}</div><div class="kv-v mono">${esc(Math.round(res.rawCount))}</div></div>
        <div class="kv"><div class="kv-k">${esc(t.analogEu)} (${esc(cfg.euUnit)})</div><div class="kv-v mono">${esc(fmt(res.engineeringValue, 3))}</div></div>
      </div>
      <div class="desc">${esc(namurLabel)}</div>
    `;
    document.getElementById('analog-code').textContent = A.generateScalingCode(analogCodeLang, cfg);
    const match = A.PLC_PRESETS.find((p) => p.rawMin === cfg.rawMin && p.rawMax === cfg.rawMax);
    document.getElementById('analog-preset').value = match ? match.id : 'custom';
  }

  function renderRs485() {
    const t = UI[lang];
    const baudRate = numOr('rs485-baud', 9600);
    const framing = document.getElementById('rs485-framing').value;
    const requestBytes = numOr('rs485-req', 8);
    const responseBytes = numOr('rs485-resp', 9);
    const slaveTurnaroundMs = numOr('rs485-turn', 50);
    const slaveCount = numOr('rs485-slaves', 1);
    const res = R.calcRs485Timing({
      baudRate,
      framing,
      requestBytes,
      responseBytes,
      slaveTurnaroundMs,
      slaveCount,
    });
    const note = framing === '8N1' ? t.rs485N81Note : '';
    document.getElementById('rs485-result').innerHTML = `
      <div class="kv-grid">
        <div class="kv"><div class="kv-k">${esc(t.rs485Char)}</div><div class="kv-v mono">${esc(fmt(res.charTimeMs, 3))} ms</div></div>
        <div class="kv"><div class="kv-k">${esc(t.rs485T15)}</div><div class="kv-v mono">${esc(fmt(res.t15Ms, 2))} ms</div></div>
        <div class="kv"><div class="kv-k">${esc(t.rs485T35)}</div><div class="kv-v mono">${esc(fmt(res.t35Ms, 2))} ms</div></div>
        <div class="kv"><div class="kv-k">${esc(t.rs485RoundTrip)}</div><div class="kv-v mono">${esc(fmt(res.roundTripMs, 2))} ms</div></div>
        <div class="kv"><div class="kv-k">${esc(t.rs485BusCycle)}</div><div class="kv-v mono">${esc(fmt(res.fullBusCycleMs, 1))} ms</div></div>
        <div class="kv"><div class="kv-k">${esc(t.rs485MaxPoll)}</div><div class="kv-v mono">${esc(fmt(res.maxPollRateHz, 2))} Hz</div></div>
      </div>
      <div class="fix"><strong>${esc(t.rs485GatewayTimeout)}</strong> ${esc(res.recommendedGatewaySerialTimeoutMs)} ms</div>
      <div class="fix"><strong>${esc(t.rs485TcpTimeout)}</strong> ${esc(res.recommendedTcpMasterTimeoutMs)} ms</div>
      ${note ? `<div class="desc">${esc(note)}</div>` : ''}
    `;
    const match = R.RS485_PRESETS.find(
      (p) =>
        p.baudRate === baudRate &&
        p.framing === framing &&
        p.requestBytes === requestBytes &&
        p.responseBytes === responseBytes &&
        p.slaveTurnaroundMs === slaveTurnaroundMs &&
        p.slaveCount === slaveCount
    );
    document.getElementById('rs485-preset').value = match ? match.id : 'custom';
  }

  function renderAll() {
    applyStaticText();
    renderOpcUa();
    renderModbus();
    renderIec();
    renderAnalog();
    renderRs485();
  }

  langToggle.addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : lang === 'zh' ? 'de' : 'en';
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

  document.querySelectorAll('[data-analog-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-analog-mode]').forEach((b) => {
        const current = b.dataset.analogMode === btn.dataset.analogMode;
        b.classList.toggle('active', current);
        b.setAttribute('aria-pressed', String(current));
      });
      document.getElementById('analog-source').value = 'signal';
      document.getElementById('analog-value').value = btn.dataset.analogMode === '0-10V' ? '5' : '12';
      renderAnalog();
    });
  });

  document.getElementById('analog-preset').addEventListener('change', (event) => {
    const preset = A.PLC_PRESETS.find((p) => p.id === event.target.value);
    if (!preset) return;
    document.getElementById('analog-raw-min').value = String(preset.rawMin);
    document.getElementById('analog-raw-max').value = String(preset.rawMax);
    renderAnalog();
  });

  document.getElementById('analog-source').addEventListener('change', (event) => {
    const defaults = { signal: '12', percent: '50', raw: '13824', eu: '5' };
    document.getElementById('analog-value').value = defaults[event.target.value] || '12';
    renderAnalog();
  });

  ['analog-raw-min', 'analog-raw-max', 'analog-eu-min', 'analog-eu-max', 'analog-eu-unit', 'analog-value'].forEach(
    (id) => {
      document.getElementById(id).addEventListener('input', renderAnalog);
    }
  );

  document.querySelectorAll('[data-code-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      analogCodeLang = btn.dataset.codeLang;
      document.querySelectorAll('[data-code-lang]').forEach((b) => {
        b.classList.toggle('active', b.dataset.codeLang === analogCodeLang);
      });
      renderAnalog();
    });
  });

  document.getElementById('copy-analog-code').addEventListener('click', (event) => {
    copyText(event.currentTarget, document.getElementById('analog-code').textContent, UI[lang].copyCode);
  });

  document.getElementById('rs485-preset').addEventListener('change', (event) => {
    const preset = R.RS485_PRESETS.find((p) => p.id === event.target.value);
    if (!preset) return;
    document.getElementById('rs485-baud').value = String(preset.baudRate);
    document.getElementById('rs485-framing').value = preset.framing;
    document.getElementById('rs485-req').value = String(preset.requestBytes);
    document.getElementById('rs485-resp').value = String(preset.responseBytes);
    document.getElementById('rs485-turn').value = String(preset.slaveTurnaroundMs);
    document.getElementById('rs485-slaves').value = String(preset.slaveCount);
    renderRs485();
  });

  ['rs485-baud', 'rs485-framing', 'rs485-req', 'rs485-resp', 'rs485-turn', 'rs485-slaves'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderRs485);
    document.getElementById(id).addEventListener('change', renderRs485);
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
