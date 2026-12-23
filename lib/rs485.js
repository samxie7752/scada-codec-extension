'use strict';

(function (root) {
  const exports = {};
  exports.RS485_PRESETS = exports.STANDARD_BAUD_RATES = void 0;
  exports.calcRs485Timing = calcRs485Timing;
  exports.STANDARD_BAUD_RATES = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200];
  exports.RS485_PRESETS = [
      {
          id: 'standard-meter',
          labelEn: '9600 8E1 Standard Meter',
          labelZh: '9600 8E1 标准仪表',
          baudRate: 9600,
          framing: '8E1',
          requestBytes: 8,
          responseBytes: 9,
          slaveTurnaroundMs: 50,
          slaveCount: 1,
      },
      {
          id: 'legacy-vfd',
          labelEn: '9600 8N1 Legacy VFD',
          labelZh: '9600 8N1 老式变频器',
          baudRate: 9600,
          framing: '8N1',
          requestBytes: 8,
          responseBytes: 9,
          slaveTurnaroundMs: 120,
          slaveCount: 1,
      },
      {
          id: 'plc-bus',
          labelEn: '19200 8E1 PLC Bus (8 Slaves)',
          labelZh: '19200 8E1 PLC 总线（8 从站）',
          baudRate: 19200,
          framing: '8E1',
          requestBytes: 8,
          responseBytes: 9,
          slaveTurnaroundMs: 80,
          slaveCount: 8,
      },
      {
          id: 'fast-mcu',
          labelEn: '115200 8N1 Fast MCU',
          labelZh: '115200 8N1 高速 MCU',
          baudRate: 115200,
          framing: '8N1',
          requestBytes: 8,
          responseBytes: 9,
          slaveTurnaroundMs: 10,
          slaveCount: 1,
      },
  ];
  function sanitizePositive(value, fallback) {
      if (value === undefined || !Number.isFinite(value) || value <= 0)
          return fallback;
      return value;
  }
  function sanitizeNonNegative(value, fallback) {
      if (value === undefined || !Number.isFinite(value) || value < 0)
          return fallback;
      return value;
  }
  function calcRs485Timing(input) {
      const baudRate = sanitizePositive(input.baudRate, 9600);
      const requestBytes = sanitizePositive(input.requestBytes, 8);
      const responseBytes = sanitizePositive(input.responseBytes, 9);
      const slaveTurnaroundMs = sanitizeNonNegative(input.slaveTurnaroundMs, 50);
      const slaveCount = sanitizePositive(input.slaveCount, 1);
      const bitsPerChar = input.framing === '8N1' ? 10 : 11;
      const charTimeMs = (bitsPerChar / baudRate) * 1000;
      const t35SpecFixed = baudRate > 19200;
      const t15Ms = t35SpecFixed ? 0.75 : 1.5 * charTimeMs;
      const t35Ms = t35SpecFixed ? 1.75 : 3.5 * charTimeMs;
      const reqWireMs = requestBytes * charTimeMs;
      const respWireMs = responseBytes * charTimeMs;
      const roundTripMs = reqWireMs + t35Ms + slaveTurnaroundMs + respWireMs + t35Ms;
      const recommendedGatewaySerialTimeoutMs = Math.max(300, Math.ceil((roundTripMs * 2.5 + 100) / 50) * 50);
      const recommendedTcpMasterTimeoutMs = Math.max(1500, recommendedGatewaySerialTimeoutMs * 2 + 500);
      const maxPollRateHz = 1000 / Math.max(1, roundTripMs);
      const fullBusCycleMs = roundTripMs * slaveCount;
      const specNote = input.framing === '8N1'
          ? 'Non-standard 8N1 framing: Modbus over Serial Line V1.02 requires 8N2 (11 bits/char) when parity is None, but many field devices default to 8N1 (10 bits/char).'
          : null;
      return {
          bitsPerChar,
          charTimeMs,
          t15Ms,
          t35Ms,
          t35SpecFixed,
          reqWireMs,
          respWireMs,
          roundTripMs,
          recommendedGatewaySerialTimeoutMs,
          recommendedTcpMasterTimeoutMs,
          maxPollRateHz,
          fullBusCycleMs,
          specNote,
      };
  }
  
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exports;
  } else {
    root.ScadaRs485 = exports;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
