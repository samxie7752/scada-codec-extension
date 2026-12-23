'use strict';

(function (root) {
  const CODES =
    typeof OPCUA_STATUS_CODES !== 'undefined'
      ? OPCUA_STATUS_CODES
      : typeof require === 'function'
      ? require('../data/opcua-codes.js').OPCUA_STATUS_CODES
      : [];

  const BY_CODE = new Map();
  for (const item of CODES) {
    BY_CODE.set(item.code, item);
  }

  const MODBUS_EXCEPTIONS = {
    0x01: {
      hex: '0x01',
      nameEn: 'Illegal Function',
      nameZh: '非法功能码 (0x01)',
      slug: '0x01-illegal-function',
      fixEn: 'Check vendor register map (FC03 vs FC04, or use FC16 for 32-bit writes).',
      fixZh: '核对厂家点表确认功能码（FC03 还是 FC04；写 32 位浮点需改用 FC16）。',
    },
    0x02: {
      hex: '0x02',
      nameEn: 'Illegal Data Address',
      nameZh: '非法数据地址 (0x02)',
      slug: '0x02-illegal-data-address',
      fixEn: 'Check 1-based vs 0-based offset (40001 -> 0x0000) and avoid unmapped gaps.',
      fixZh: '排查 1 基与 0 基地址偏移（40001 → 0x0000），并避免跨空洞批量连读。',
    },
    0x03: {
      hex: '0x03',
      nameEn: 'Illegal Data Value',
      nameZh: '非法数据值 (0x03)',
      slug: '0x03-illegal-data-value',
      fixEn: 'Cap read quantity <= 125 registers and verify write setpoint bounds.',
      fixZh: '单次读寄存器数量限制在 125 以内，并核对写入值范围与字节序。',
    },
    0x04: {
      hex: '0x04',
      nameEn: 'Slave Device Failure',
      nameZh: '从站设备故障 (0x04)',
      slug: '0x04-slave-device-failure',
      fixEn: 'Inspect PLC/meter fault LEDs and internal diagnostic buffer.',
      fixZh: '查看现场设备故障指示灯与 PLC 诊断缓冲区，必要时在检修窗重启。',
    },
    0x05: {
      hex: '0x05',
      nameEn: 'Acknowledge',
      nameZh: '已确认，处理中 (0x05)',
      slug: '0x05-acknowledge',
      fixEn: 'Not fatal: wait 1–3s and poll status register for completion.',
      fixZh: '非致命错误：等待 1–3 秒后轮询状态寄存器确认操作完成即可。',
    },
    0x06: {
      hex: '0x06',
      nameEn: 'Slave Device Busy',
      nameZh: '从站忙 (0x06)',
      slug: '0x06-slave-device-busy',
      fixEn: 'Slow down polling interval (500–1000ms) and retry with backoff.',
      fixZh: '放宽采集轮询周期（500–1000ms），收到 0x06 后退避重试。',
    },
    0x08: {
      hex: '0x08',
      nameEn: 'Memory Parity Error',
      nameZh: '存储奇偶校验错误 (0x08)',
      slug: '0x08-memory-parity-error',
      fixEn: 'Retry once; inspect PLC diagnostic buffer and file record parameters (FC20/21).',
      fixZh: '先重试一次；排查 PLC 硬件诊断缓冲区及 FC20/FC21 文件记录参数。',
    },
    0x0a: {
      hex: '0x0A',
      nameEn: 'Gateway Path Unavailable',
      nameZh: '网关路径不可用 (0x0A)',
      slug: '0x0a-gateway-path-unavailable',
      fixEn: 'Check gateway serial port config and Unit ID routing table.',
      fixZh: '登录串口网关检查串口模式及 Unit ID 路由映射表，清理僵尸 TCP 连接。',
    },
    0x0b: {
      hex: '0x0B',
      nameEn: 'Gateway Target Device Failed to Respond',
      nameZh: '网关目标从站无响应 (0x0B)',
      slug: '0x0b-gateway-target-device-failed-to-respond',
      fixEn: 'Verify Slave ID, RS-485 A/B polarity, baud/parity (8N1/8E1), and timeout.',
      fixZh: '核对从站 ID、RS-485 A/B 极性、波特率/校验位（8N1/8E1）及网关超时时间。',
    },
  };

  const modbusDecoderModule =
    typeof require === 'function' ? require('./modbus-decoder.js') : root.ScadaModbusDecoder;
  const modbusDecoder = modbusDecoderModule.createModbusDecoder({
    parseHexBytes,
    formatHex,
    calcModbusCrc16,
    MODBUS_EXCEPTIONS,
  });
  const decodeModbusFrame = modbusDecoder.decodeModbusFrame;

  function parseOpcUaInput(raw) {
    const s = String(raw || '').trim();
    if (!s) return null;

    const lower = s.toLowerCase();
    const exact = CODES.find((e) => e.name.toLowerCase() === lower);
    if (exact) return exact.code;

    if (/^0x[0-9a-f]{1,8}$/i.test(s)) {
      return parseInt(s.slice(2), 16) >>> 0;
    }

    if (/^-?\d+$/.test(s)) {
      if (s.length === 8 && /^[048]/.test(s)) {
        const asHex = parseInt(s, 16) >>> 0;
        if (BY_CODE.has(asHex) || BY_CODE.has((asHex & 0xffff0000) >>> 0) || s.endsWith('0000')) {
          return asHex;
        }
      }
      const num = Number(s);
      if (!Number.isSafeInteger(num) || num < -2147483648 || num > 4294967295) {
        return null;
      }
      return num >>> 0;
    }

    if (/^[0-9a-f]{1,8}$/i.test(s)) {
      return parseInt(s, 16) >>> 0;
    }

    return null;
  }

  function decodeOpcUaStatusCode(codeInput) {
    const code = codeInput >>> 0;
    const hex = '0x' + code.toString(16).toUpperCase().padStart(8, '0');
    const signedInt32 = code | 0;
    const binary32 = code.toString(2).padStart(32, '0');
    const sevNum = (code >>> 30) & 0x3;
    const severityBits = sevNum.toString(2).padStart(2, '0');
    const severity = sevNum === 0 ? 'Good' : sevNum === 1 ? 'Uncertain' : sevNum === 2 ? 'Bad' : 'Reserved';
    const subCodeHex = '0x' + ((code >>> 16) & 0x3fff).toString(16).toUpperCase().padStart(4, '0');
    const baseCode = (code & 0xffff0000) >>> 0;
    const baseHex = '0x' + baseCode.toString(16).toUpperCase().padStart(8, '0');

    const infoTypeNum = (code >>> 10) & 0x3;
    const infoTypeBits = infoTypeNum.toString(2).padStart(2, '0');
    const infoType = infoTypeNum === 0 ? 'NotUsed' : infoTypeNum === 1 ? 'DataValue' : 'Reserved';
    const infoBitsApplicable = infoType === 'DataValue';
    const limitNum = infoBitsApplicable ? (code >>> 8) & 0x3 : 0;
    const limitBits = ['None', 'Low', 'High', 'Constant'][limitNum];
    const overflow = infoBitsApplicable && (code & 0x0080) !== 0;
    const historianBits = infoBitsApplicable ? code & 0x001f : 0;
    const structureChanged = (code & 0x8000) !== 0;
    const semanticsChanged = (code & 0x4000) !== 0;

    const flags = [];
    if (structureChanged) flags.push({ en: 'StructureChanged', zh: '结构变更 (StructureChanged)' });
    if (semanticsChanged) flags.push({ en: 'SemanticsChanged', zh: '语义变更 (SemanticsChanged)' });
    if (overflow) flags.push({ en: 'Overflow (Queue Dropped!)', zh: '队列溢出丢数 (Overflow!)' });
    if (limitNum !== 0) flags.push({ en: `Limit:${limitBits}`, zh: `限幅:${limitBits}` });
    if (historianBits !== 0) {
      flags.push({
        en: `Historian:0x${historianBits.toString(16).toUpperCase()}`,
        zh: `历史标志:0x${historianBits.toString(16).toUpperCase()}`,
      });
    }

    const matched = BY_CODE.get(code) || BY_CODE.get(baseCode) || null;

    return {
      code,
      hex,
      signedInt32,
      binary32,
      severityBits,
      severity,
      subCodeHex,
      baseCode,
      baseHex,
      structureChanged,
      semanticsChanged,
      infoTypeBits,
      infoType,
      infoBitsApplicable,
      limitBits,
      overflow,
      historianBits,
      flags,
      matched,
    };
  }

  function parseHexBytes(raw) {
    const cleaned = String(raw || '')
      .replace(/0x/gi, ' ')
      .replace(/[^0-9a-fA-F]/g, '');
    if (!cleaned || cleaned.length % 2 !== 0) return null;
    const out = [];
    for (let i = 0; i < cleaned.length; i += 2) {
      out.push(parseInt(cleaned.slice(i, i + 2), 16));
    }
    return out;
  }

  function formatHex(bytes) {
    return bytes.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
  }

  function calcModbusCrc16(bytes) {
    let crc = 0xffff;
    for (const byte of bytes) {
      crc ^= byte & 0xff;
      for (let i = 0; i < 8; i++) {
        crc = crc & 1 ? (crc >>> 1) ^ 0xa001 : crc >>> 1;
      }
    }
    const lowByte = crc & 0xff;
    const highByte = (crc >>> 8) & 0xff;
    return {
      crc,
      lowByte,
      highByte,
      hexWireOrder: formatHex([lowByte, highByte]),
      hexWord: '0x' + crc.toString(16).toUpperCase().padStart(4, '0'),
    };
  }

  function decodeFloat32AllOrders(input) {
    const bytes4 = typeof input === 'string' ? parseHexBytes(input) : input;
    if (!bytes4 || bytes4.length !== 4) return null;
    const specs = [
      { order: 'ABCD', idx: [0, 1, 2, 3] },
      { order: 'CDAB', idx: [2, 3, 0, 1] },
      { order: 'BADC', idx: [1, 0, 3, 2] },
      { order: 'DCBA', idx: [3, 2, 1, 0] },
    ];
    return specs.map((spec) => {
      const ordered = spec.idx.map((i) => bytes4[i]);
      const buf = new ArrayBuffer(4);
      const view = new DataView(buf);
      ordered.forEach((b, i) => view.setUint8(i, b));
      const f = view.getFloat32(0, false);
      const int32 = view.getInt32(0, false);
      const formatted = Number.isFinite(f)
        ? Math.abs(f) !== 0 && (Math.abs(f) < 1e-4 || Math.abs(f) >= 1e7)
          ? f.toExponential(4)
          : Number(f.toPrecision(7)).toString()
        : String(f);
      return {
        order: spec.order,
        hex: formatHex(ordered),
        float32: f,
        formatted,
        int32,
      };
    });
  }

  function expectedNoCrcRtuLength(bytes) {
    if (bytes.length < 3) return null;
    const fc = bytes[1];
    if ((fc & 0x80) !== 0) return bytes.length === 3 ? 3 : null;
    const baseFc = fc;
    const qty16 = () => (bytes[4] << 8) | bytes[5];

    if (baseFc === 1 || baseFc === 2) {
      if (bytes.length === 6 && qty16() >= 1 && qty16() <= 2000) return 6;
      if (bytes.length >= 3) {
        const bc = bytes[2];
        if (bc >= 1 && bc <= 250 && bytes.length === 3 + bc) return bytes.length;
      }
      return null;
    }
    if (baseFc === 3 || baseFc === 4) {
      if (bytes.length === 6 && qty16() >= 1 && qty16() <= 125) return 6;
      if (bytes.length >= 3) {
        const bc = bytes[2];
        if (bc >= 2 && bc <= 250 && bc % 2 === 0 && bytes.length === 3 + bc) return bytes.length;
      }
      return null;
    }
    if (baseFc === 5 || baseFc === 6) return bytes.length === 6 ? 6 : null;
    if (baseFc === 15 || baseFc === 16) {
      if (bytes.length === 6) return 6;
      if (bytes.length >= 8) {
        const qty = qty16();
        const bc = bytes[6];
        const maxQty = baseFc === 15 ? 1968 : 123;
        const expectedBc = baseFc === 15 ? Math.ceil(qty / 8) : qty * 2;
        if (qty >= 1 && qty <= maxQty && bc === expectedBc && bytes.length === 7 + bc) return bytes.length;
      }
      return null;
    }
    return null;
  }

  function computeFrameFloats(res) {
    if (!res || res.isException || !res.registers || res.registers.length < 2) return null;
    if (res.functionCode !== 3 && res.functionCode !== 4 && res.functionCode !== 16) return null;
    return decodeFloat32AllOrders(`${res.registers[0].hex} ${res.registers[1].hex}`);
  }

  function inspectModbusQuick(raw, mode, directionHint) {
    mode = mode || 'auto';
    directionHint = directionHint || 'auto';
    const bytes = parseHexBytes(raw);
    if (!bytes || bytes.length < 3) {
      return { valid: false };
    }

    if (bytes.length === 4) {
      return {
        valid: true,
        kind: 'float32',
        hex: formatHex(bytes),
        floats: decodeFloat32AllOrders(bytes),
      };
    }

    const hasValidRtuCrc = (() => {
      if (bytes.length < 5) return false;
      const crc = calcModbusCrc16(bytes.slice(0, bytes.length - 2));
      return bytes[bytes.length - 2] === crc.lowByte && bytes[bytes.length - 1] === crc.highByte;
    })();

    const protoId = bytes.length >= 9 ? (bytes[2] << 8) | bytes[3] : -1;
    const mbapLen = bytes.length >= 9 ? (bytes[4] << 8) | bytes[5] : -1;
    const isTcpLike =
      mode !== 'rtu' && !hasValidRtuCrc && protoId === 0 && mbapLen >= 3 && bytes.length === 6 + mbapLen;

    if (!hasValidRtuCrc && mode !== 'tcp' && !isTcpLike) {
      const noCrcLength = expectedNoCrcRtuLength(bytes);
      if (noCrcLength !== null) {
        const crc = calcModbusCrc16(bytes);
        const framed = decodeModbusFrame(formatHex([...bytes, crc.lowByte, crc.highByte]), 'rtu', directionHint);
        if (framed.valid) {
          return {
            ...framed,
            kind: 'frame',
            hex: formatHex(bytes),
            bytes,
            crcValid: false,
            crcReceivedHex: null,
            crcExpectedHex: null,
            crcMissing: true,
            crcIfAppended: crc.hexWireOrder,
            rtuCrcDiagnostic: undefined,
            floats: computeFrameFloats(framed),
          };
        }
      }
    }

    if (bytes.length < 5) return { valid: false };
    const res = decodeModbusFrame(formatHex(bytes), mode, directionHint);
    if (!res.valid) return { valid: false, error: res.error };
    return {
      ...res,
      kind: 'frame',
      crcMissing: false,
      crcIfAppended: calcModbusCrc16(bytes).hexWireOrder,
      floats: computeFrameFloats(res),
    };
  }

  const api = {
    parseOpcUaInput,
    decodeOpcUaStatusCode,
    parseHexBytes,
    formatHex,
    calcModbusCrc16,
    decodeFloat32AllOrders,
    decodeModbusFrame,
    inspectModbusQuick,
    OPCUA_STATUS_CODES: CODES,
    MODBUS_EXCEPTIONS,
    MODBUS_FUNCTIONS: modbusDecoderModule.MODBUS_FUNCTIONS,
    MODBUS_FRAME_SAMPLES: modbusDecoderModule.MODBUS_FRAME_SAMPLES,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ScadaDecoders = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
