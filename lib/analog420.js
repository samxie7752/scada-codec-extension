'use strict';

(function (root) {
  const exports = {};
  exports.PLC_PRESETS = void 0;
  exports.getSignalRange = getSignalRange;
  exports.evaluateNamurNe43 = evaluateNamurNe43;
  exports.scaleFromSignal = scaleFromSignal;
  exports.scaleFromPercent = scaleFromPercent;
  exports.scaleFromRaw = scaleFromRaw;
  exports.scaleFromEu = scaleFromEu;
  exports.generateScalingCode = generateScalingCode;
  exports.PLC_PRESETS = [
      { id: 'siemens', labelEn: 'Siemens S7-1200 / S7-1500 (0 – 27648)', labelZh: '西门子 S7-1200 / S7-1500 (0 – 27648)', rawMin: 0, rawMax: 27648 },
      { id: 'rockwell_ma', labelEn: 'Allen-Bradley / Rockwell 4–20mA EU (4000 – 20000)', labelZh: '罗克韦尔 AB 4–20mA 工程计数 (4000 – 20000)', rawMin: 4000, rawMax: 20000 },
      { id: 'rockwell_16', labelEn: 'Rockwell / Signed 15-bit (0 – 32767)', labelZh: '通用 15 位有符号 (0 – 32767)', rawMin: 0, rawMax: 32767 },
      { id: 'adc12', labelEn: '12-bit ADC / Compact PLC (0 – 4095)', labelZh: '12 位 ADC / 小型 PLC (0 – 4095)', rawMin: 0, rawMax: 4095 },
      { id: 'adc16', labelEn: '16-bit Unsigned (0 – 65535)', labelZh: '16 位无符号 (0 – 65535)', rawMin: 0, rawMax: 65535 },
  ];
  function getSignalRange(mode) {
      if (mode === '4-20mA')
          return { min: 4, max: 20, unit: 'mA' };
      if (mode === '0-20mA')
          return { min: 0, max: 20, unit: 'mA' };
      return { min: 0, max: 10, unit: 'V' };
  }
  function evaluateNamurNe43(mode, signal) {
      if (mode !== '4-20mA') {
          return { status: 'na', labelEn: 'NAMUR NE43 applies to 4–20 mA loops', labelZh: 'NAMUR NE43 故障带仅适用于 4–20 mA 电流环' };
      }
      if (signal <= 3.6) {
          return {
              status: 'wire_break',
              labelEn: 'NAMUR NE43 Fault (≤ 3.6 mA): Wire Break / Power Loss',
              labelZh: 'NAMUR NE43 故障 (≤ 3.6 mA)：断线或传感器失电',
          };
      }
      if (signal < 3.8) {
          return {
              status: 'under_warning',
              labelEn: 'Under-Range Warning (3.6 – 3.8 mA)',
              labelZh: '低量程预警 (3.6 – 3.8 mA)',
          };
      }
      if (signal <= 20.5) {
          return {
              status: 'normal',
              labelEn: 'Normal Measurement Band (3.8 – 20.5 mA)',
              labelZh: '正常测量区间 (3.8 – 20.5 mA)',
          };
      }
      if (signal < 21.0) {
          return {
              status: 'over_warning',
              labelEn: 'Over-Range Warning (20.5 – 21.0 mA)',
              labelZh: '超量程预警 (20.5 – 21.0 mA)',
          };
      }
      return {
          status: 'over_fault',
          labelEn: 'NAMUR NE43 Fault (≥ 21.0 mA): Sensor Saturation / Short',
          labelZh: 'NAMUR NE43 故障 (≥ 21.0 mA)：传感器饱和或短路',
      };
  }
  function buildResult(cfg, fraction) {
      const { min: signalMin, max: signalMax, unit: signalUnit } = getSignalRange(cfg.mode);
      const signal = signalMin + fraction * (signalMax - signalMin);
      const rawCount = cfg.rawMin + fraction * (cfg.rawMax - cfg.rawMin);
      const engineeringValue = cfg.euMin + fraction * (cfg.euMax - cfg.euMin);
      const namur = evaluateNamurNe43(cfg.mode, signal);
      return {
          signal,
          signalUnit,
          signalMin,
          signalMax,
          percent: fraction * 100,
          rawCount,
          engineeringValue,
          namurStatus: namur.status,
          namurLabelEn: namur.labelEn,
          namurLabelZh: namur.labelZh,
      };
  }
  function scaleFromSignal(cfg, signal) {
      const { min, max } = getSignalRange(cfg.mode);
      const fraction = max === min ? 0 : (signal - min) / (max - min);
      return buildResult(cfg, fraction);
  }
  function scaleFromPercent(cfg, percent) {
      return buildResult(cfg, percent / 100);
  }
  function scaleFromRaw(cfg, raw) {
      const span = cfg.rawMax - cfg.rawMin;
      const fraction = span === 0 ? 0 : (raw - cfg.rawMin) / span;
      return buildResult(cfg, fraction);
  }
  function scaleFromEu(cfg, eu) {
      const span = cfg.euMax - cfg.euMin;
      const fraction = span === 0 ? 0 : (eu - cfg.euMin) / span;
      return buildResult(cfg, fraction);
  }
  function generateScalingCode(lang, cfg) {
      const isUnsigned16 = cfg.rawMin >= 0 && cfg.rawMax > 32767 && cfg.rawMax <= 65535;
      const needsDint = cfg.rawMax > 32767 || cfg.rawMin < -32768;
      if (lang === 'scl') {
          const typePrefix = isUnsigned16 ? 'UINT#' : needsDint ? 'DINT#' : 'INT#';
          return `// Siemens TIA Portal SCL (NORM_X + SCALE_X)
  // Ensure #RawInput matches ${typePrefix.slice(0, -1)}; check wire-break / overflow flags before scaling
  #NormVal := NORM_X(
      MIN := ${typePrefix}${cfg.rawMin},
      VALUE := #RawInput,
      MAX := ${typePrefix}${cfg.rawMax}
  );
  // Optional: #NormVal := LIMIT(MN := 0.0, IN := #NormVal, MX := 1.0);
  #EngValue := SCALE_X(
      MIN := REAL#${cfg.euMin.toFixed(1)},
      VALUE := #NormVal,
      MAX := REAL#${cfg.euMax.toFixed(1)}
  ); // Unit: ${cfg.euUnit}`;
      }
      if (lang === 'st') {
          const convFn = isUnsigned16 ? 'UINT_TO_REAL' : needsDint ? 'DINT_TO_REAL' : 'INT_TO_REAL';
          return `(* IEC 61131-3 Structured Text *)
  EngValue := ${cfg.euMin.toFixed(2)} + (${convFn}(RawInput) - ${cfg.rawMin.toFixed(1)})
      * (${cfg.euMax.toFixed(2)} - ${cfg.euMin.toFixed(2)})
      / (${cfg.rawMax.toFixed(1)} - ${cfg.rawMin.toFixed(1)}); (* ${cfg.euUnit} *)`;
      }
      return `def scale_analog(raw: float) -> float:
      """Scale raw PLC count (${cfg.rawMin}..${cfg.rawMax}) to ${cfg.euMin}..${cfg.euMax} ${cfg.euUnit}"""
      span = ${cfg.rawMax} - ${cfg.rawMin}
      if span == 0:
          raise ValueError("rawMin and rawMax must differ")
      frac = (raw - ${cfg.rawMin}) / span
      return ${cfg.euMin} + frac * (${cfg.euMax} - ${cfg.euMin})`;
  }
  
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exports;
  } else {
    root.ScadaAnalog420 = exports;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
