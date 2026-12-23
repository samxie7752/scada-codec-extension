'use strict';

(function (root) {
  const exports = {};
  exports.IEC104_COTS = exports.IEC104_TYPE_IDS = exports.IEC104_FRAME_SAMPLES = void 0;
  exports.parseHexString = parseHexString;
  exports.formatHex = formatHex;
  exports.decodeCp56Time2a = decodeCp56Time2a;
  exports.encodeCp56Time2a = encodeCp56Time2a;
  exports.decodeIec104Frame = decodeIec104Frame;
  exports.IEC104_FRAME_SAMPLES = [
      {
          label: 'M_ME_TF_1 (Float + TS)',
          hex: '68 19 02 00 04 00 24 01 03 00 01 00 01 10 00 00 00 BC 41 00 B8 0B 15 0F 1A 05 1A',
      },
      {
          label: 'C_IC_NA_1 (Interrogation)',
          hex: '68 0E 00 00 00 00 64 01 06 00 01 00 00 00 00 14',
      },
      {
          label: 'U-Frame (STARTDT act)',
          hex: '68 04 07 00 00 00',
      },
      {
          label: 'S-Frame (ACK N(R)=12)',
          hex: '68 04 01 00 18 00',
      },
      {
          label: 'M_SP_TB_1 (Single Pt + TS)',
          hex: '68 15 06 00 02 00 1E 01 03 00 01 00 01 00 00 01 B8 0B 15 0F 1A 05 1A',
      },
  ];
  exports.IEC104_TYPE_IDS = {
      1: { name: 'M_SP_NA_1', descEn: 'Single-point information', descZh: '单点遥信（不带时标）' },
      3: { name: 'M_DP_NA_1', descEn: 'Double-point information', descZh: '双点遥信（不带时标）' },
      5: { name: 'M_ST_NA_1', descEn: 'Step position information', descZh: '步位置信息（档位）' },
      7: { name: 'M_BO_NA_1', descEn: 'Bitstring of 32 bit', descZh: '32 位比特串' },
      9: { name: 'M_ME_NA_1', descEn: 'Measured value, normalized', descZh: '归一化遥测值' },
      11: { name: 'M_ME_NB_1', descEn: 'Measured value, scaled', descZh: '标度化遥测值（16 位有符号整数）' },
      13: { name: 'M_ME_NC_1', descEn: 'Measured value, short floating point', descZh: '短浮点遥测值（IEEE 754 Float32）' },
      15: { name: 'M_IT_NA_1', descEn: 'Integrated totals', descZh: '累计量（电度）' },
      30: { name: 'M_SP_TB_1', descEn: 'Single-point information with CP56Time2a', descZh: '带 CP56Time2a 时标的单点遥信' },
      31: { name: 'M_DP_TB_1', descEn: 'Double-point information with CP56Time2a', descZh: '带 CP56Time2a 时标的双点遥信' },
      34: { name: 'M_ME_TD_1', descEn: 'Measured value, normalized with CP56Time2a', descZh: '带时标的归一化遥测值' },
      35: { name: 'M_ME_TE_1', descEn: 'Measured value, scaled with CP56Time2a', descZh: '带时标的标度化遥测值' },
      36: { name: 'M_ME_TF_1', descEn: 'Measured value, short float with CP56Time2a', descZh: '带 CP56Time2a 时标的短浮点遥测' },
      37: { name: 'M_IT_TB_1', descEn: 'Integrated totals with CP56Time2a', descZh: '带时标的累计量' },
      45: { name: 'C_SC_NA_1', descEn: 'Single command', descZh: '单点遥控命令' },
      46: { name: 'C_DC_NA_1', descEn: 'Double command', descZh: '双点遥控命令' },
      48: { name: 'C_SE_NA_1', descEn: 'Set-point command, normalized', descZh: '归一化设点命令' },
      49: { name: 'C_SE_NB_1', descEn: 'Set-point command, scaled', descZh: '标度化设点命令' },
      50: { name: 'C_SE_NC_1', descEn: 'Set-point command, short float', descZh: '短浮点设点命令' },
      70: { name: 'M_EI_NA_1', descEn: 'End of initialization', descZh: '初始化结束' },
      100: { name: 'C_IC_NA_1', descEn: 'Interrogation command', descZh: '总召唤命令' },
      101: { name: 'C_CI_NA_1', descEn: 'Counter interrogation command', descZh: '计数量召唤（电度总召）' },
      102: { name: 'C_RD_NA_1', descEn: 'Read command', descZh: '读命令' },
      103: { name: 'C_CS_NA_1', descEn: 'Clock synchronization command', descZh: '时钟同步命令' },
      105: { name: 'C_RP_NA_1', descEn: 'Reset process command', descZh: '复位进程命令' },
  };
  exports.IEC104_COTS = {
      1: { en: 'Periodic / cyclic', zh: '周期/循环' },
      2: { en: 'Background scan', zh: '背景扫描' },
      3: { en: 'Spontaneous', zh: '突发（自发上报）' },
      4: { en: 'Initialized', zh: '初始化' },
      5: { en: 'Request or requested', zh: '请求或被请求' },
      6: { en: 'Activation', zh: '激活' },
      7: { en: 'Activation confirmation', zh: '激活确认' },
      8: { en: 'Deactivation', zh: '停止激活' },
      9: { en: 'Deactivation confirmation', zh: '停止激活确认' },
      10: { en: 'Activation termination', zh: '激活终止' },
      20: { en: 'Interrogated by station interrogation', zh: '响应站召唤（总召）' },
      37: { en: 'Requested by general counter request', zh: '响应计数量总召' },
      44: { en: 'Unknown type identification', zh: '未知的类型标识' },
      45: { en: 'Unknown cause of transmission', zh: '未知的传送原因' },
      46: { en: 'Unknown common address of ASDU', zh: '未知的应用服务数据单元公共地址' },
      47: { en: 'Unknown information object address', zh: '未知的信息对象地址' },
  };
  function parseHexString(input) {
      const cleaned = input
          .replace(/0x/gi, ' ')
          .replace(/[^0-9a-fA-F]/g, '');
      if (!cleaned || cleaned.length % 2 !== 0)
          return null;
      const bytes = [];
      for (let i = 0; i < cleaned.length; i += 2) {
          bytes.push(parseInt(cleaned.slice(i, i + 2), 16));
      }
      return bytes;
  }
  function formatHex(bytes) {
      return bytes.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
  }
  function pad2(n) {
      return String(n).padStart(2, '0');
  }
  function pad3(n) {
      return String(n).padStart(3, '0');
  }
  function decodeCp56Time2a(input) {
      const bytes = typeof input === 'string' ? parseHexString(input) : input;
      if (!bytes || bytes.length !== 7) {
          return {
              valid: false,
              error: 'CP56Time2a requires exactly 7 bytes (14 hex characters).',
              bytes: bytes ?? [],
              hex: bytes ? formatHex(bytes) : '',
              year: 2000,
              month: 1,
              day: 1,
              dayOfWeek: 0,
              hours: 0,
              minutes: 0,
              seconds: 0,
              milliseconds: 0,
              invalidFlag: false,
              summerTime: false,
              isoString: '',
              segments: [],
          };
      }
      const msTotal = bytes[0] | (bytes[1] << 8);
      const seconds = Math.floor(msTotal / 1000);
      const milliseconds = msTotal % 1000;
      const minutes = bytes[2] & 0x3f;
      const invalidFlag = (bytes[2] & 0x80) !== 0;
      const hours = bytes[3] & 0x1f;
      const summerTime = (bytes[3] & 0x80) !== 0;
      const day = bytes[4] & 0x1f;
      const dayOfWeek = (bytes[4] >>> 5) & 0x07;
      const month = bytes[5] & 0x0f;
      const yearOffset = bytes[6] & 0x7f;
      const year = 2000 + yearOffset;
      const rangeValid = msTotal <= 59999 &&
          minutes <= 59 &&
          hours <= 23 &&
          day >= 1 &&
          day <= 31 &&
          month >= 1 &&
          month <= 12 &&
          yearOffset <= 99;
      const isoString = `${year}-${pad2(month)}-${pad2(day)}T${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}.${pad3(milliseconds)}`;
      const segments = [
          {
              start: 0,
              end: 1,
              label: 'Milliseconds (LE)',
              value: `${msTotal} ms (${seconds}s ${milliseconds}ms)`,
              hex: formatHex(bytes.slice(0, 2)),
              color: 'cyan',
          },
          {
              start: 2,
              end: 2,
              label: 'Minutes + IV',
              value: `${minutes} min | IV=${invalidFlag ? 1 : 0}`,
              hex: formatHex([bytes[2]]),
              color: invalidFlag ? 'rose' : 'emerald',
          },
          {
              start: 3,
              end: 3,
              label: 'Hours + SU',
              value: `${hours} h | SU=${summerTime ? 1 : 0}`,
              hex: formatHex([bytes[3]]),
              color: 'amber',
          },
          {
              start: 4,
              end: 4,
              label: 'Day + DOW',
              value: `Day ${day} | DOW=${dayOfWeek}`,
              hex: formatHex([bytes[4]]),
              color: 'violet',
          },
          {
              start: 5,
              end: 5,
              label: 'Month',
              value: `Month ${month}`,
              hex: formatHex([bytes[5]]),
              color: 'cyan',
          },
          {
              start: 6,
              end: 6,
              label: 'Year (+2000)',
              value: `${year}`,
              hex: formatHex([bytes[6]]),
              color: 'emerald',
          },
      ];
      return {
          valid: rangeValid,
          error: rangeValid ? undefined : 'Field value out of CP56Time2a valid range (ms/min/hour/day/month).',
          bytes,
          hex: formatHex(bytes),
          year,
          month,
          day,
          dayOfWeek,
          hours,
          minutes,
          seconds,
          milliseconds,
          invalidFlag,
          summerTime,
          isoString,
          segments,
      };
  }
  function encodeCp56Time2a(params) {
      const msTotal = Math.max(0, Math.min(59999, params.seconds * 1000 + params.milliseconds));
      const b0 = msTotal & 0xff;
      const b1 = (msTotal >>> 8) & 0xff;
      const b2 = (params.minutes & 0x3f) | (params.invalidFlag ? 0x80 : 0);
      const b3 = (params.hours & 0x1f) | (params.summerTime ? 0x80 : 0);
      const dow = params.dayOfWeek ?? 0;
      const b4 = (params.day & 0x1f) | ((dow & 0x07) << 5);
      const b5 = params.month & 0x0f;
      const clampedYearOffset = Math.max(0, Math.min(99, Math.trunc(params.year) - 2000));
      const b6 = clampedYearOffset & 0x7f;
      return decodeCp56Time2a([b0, b1, b2, b3, b4, b5, b6]);
  }
  function readInt16LE(bytes, offset) {
      const val = bytes[offset] | (bytes[offset + 1] << 8);
      return val >= 0x8000 ? val - 0x10000 : val;
  }
  function readFloat32LE(bytes, offset) {
      const buf = new ArrayBuffer(4);
      const view = new DataView(buf);
      for (let i = 0; i < 4; i++)
          view.setUint8(i, bytes[offset + i]);
      return view.getFloat32(0, true);
  }
  function formatQds(qds) {
      const flags = [];
      if (qds & 0x01)
          flags.push('OV');
      if (qds & 0x10)
          flags.push('BL');
      if (qds & 0x20)
          flags.push('SB');
      if (qds & 0x40)
          flags.push('NT');
      if (qds & 0x80)
          flags.push('IV');
      return flags.length ? `0x${formatHex([qds])} (${flags.join(',')})` : `0x00 (Valid)`;
  }
  function decodeIec104Frame(rawHex) {
      const bytes = parseHexString(rawHex);
      if (!bytes || bytes.length < 6) {
          return {
              valid: false,
              error: 'IEC 104 APDU must be at least 6 bytes (starting with 0x68).',
              bytes: bytes ?? [],
              hex: bytes ? formatHex(bytes) : '',
              apduLength: 0,
              format: 'U',
              segments: [],
          };
      }
      if (bytes[0] !== 0x68) {
          return {
              valid: false,
              error: `Invalid Start Byte 0x${formatHex([bytes[0]])}; IEC 104 frames must start with 0x68.`,
              bytes,
              hex: formatHex(bytes),
              apduLength: bytes[1],
              format: 'U',
              segments: [],
          };
      }
      const apduLength = bytes[1];
      if (apduLength < 4 || apduLength > 253) {
          return {
              valid: false,
              error: `Invalid APDU length ${apduLength}: IEC 60870-5-104 allows 4 to 253 bytes.`,
              bytes,
              hex: formatHex(bytes),
              apduLength,
              format: 'U',
              segments: [],
          };
      }
      if (bytes.length !== apduLength + 2) {
          return {
              valid: false,
              error: `Length mismatch: APDU length field is ${apduLength} (expects ${apduLength + 2} total bytes), got ${bytes.length} bytes.`,
              bytes,
              hex: formatHex(bytes),
              apduLength,
              format: 'U',
              segments: [],
          };
      }
      const segments = [
          { start: 0, end: 0, label: 'Start', value: '0x68', hex: '68', color: 'slate' },
          {
              start: 1,
              end: 1,
              label: 'APDU Len',
              value: `${apduLength} bytes`,
              hex: formatHex([apduLength]),
              color: 'slate',
          },
      ];
      const c0 = bytes[2];
      const c1 = bytes[3];
      const c2 = bytes[4];
      const c3 = bytes[5];
      // U-Format: bits 0-1 == 11 (0x03), fixed APDU length 4, C1..C3 == 0, single command bit
      if ((c0 & 0x03) === 0x03) {
          if (apduLength !== 4 || c1 !== 0 || c2 !== 0 || c3 !== 0) {
              return {
                  valid: false,
                  error: 'Invalid U-Format frame: APDU length must be 4 and control bytes C1..C3 must be 0x00.',
                  bytes,
                  hex: formatHex(bytes),
                  apduLength,
                  format: 'U',
                  segments,
              };
          }
          const cmds = [];
          if (c0 & 0x04)
              cmds.push('STARTDT act');
          if (c0 & 0x08)
              cmds.push('STARTDT con');
          if (c0 & 0x10)
              cmds.push('STOPDT act');
          if (c0 & 0x20)
              cmds.push('STOPDT con');
          if (c0 & 0x40)
              cmds.push('TESTFR act');
          if (c0 & 0x80)
              cmds.push('TESTFR con');
          if (cmds.length !== 1) {
              return {
                  valid: false,
                  error: `Invalid U-Format control byte 0x${formatHex([c0])}: expected exactly one U-frame command bit.`,
                  bytes,
                  hex: formatHex(bytes),
                  apduLength,
                  format: 'U',
                  segments,
              };
          }
          const uCommand = cmds[0];
          segments.push({
              start: 2,
              end: 5,
              label: 'APCI (U-Frame)',
              value: uCommand,
              hex: formatHex(bytes.slice(2, 6)),
              color: 'violet',
          });
          return {
              valid: true,
              bytes,
              hex: formatHex(bytes),
              apduLength,
              format: 'U',
              uCommand,
              segments,
          };
      }
      // S-Format: bits 0-1 == 01 (0x01), fixed APDU length 4, C0=0x01, C1=0x00, C2 bit 0 == 0
      if ((c0 & 0x03) === 0x01) {
          if (apduLength !== 4 || c0 !== 0x01 || c1 !== 0x00 || (c2 & 0x01) !== 0) {
              return {
                  valid: false,
                  error: 'Invalid S-Format frame: APDU length must be 4, C0=0x01, C1=0x00, and C2 bit 0 must be 0.',
                  bytes,
                  hex: formatHex(bytes),
                  apduLength,
                  format: 'S',
                  segments,
              };
          }
          const recvSeq = ((c3 << 8) | c2) >>> 1;
          segments.push({
              start: 2,
              end: 5,
              label: 'APCI (S-Frame)',
              value: `Supervisory ACK N(R)=${recvSeq}`,
              hex: formatHex(bytes.slice(2, 6)),
              color: 'amber',
          });
          return {
              valid: true,
              bytes,
              hex: formatHex(bytes),
              apduLength,
              format: 'S',
              recvSeq,
              segments,
          };
      }
      // I-Format: C0 bit 0 == 0 and C2 bit 0 == 0
      if ((c2 & 0x01) !== 0) {
          return {
              valid: false,
              error: `Invalid I-Format control field: C2 (0x${formatHex([c2])}) LSB must be 0.`,
              bytes,
              hex: formatHex(bytes),
              apduLength,
              format: 'I',
              segments,
          };
      }
      const sendSeq = ((c1 << 8) | c0) >>> 1;
      const recvSeq = ((c3 << 8) | c2) >>> 1;
      segments.push({
          start: 2,
          end: 5,
          label: 'APCI (I-Frame)',
          value: `N(S)=${sendSeq}, N(R)=${recvSeq}`,
          hex: formatHex(bytes.slice(2, 6)),
          color: 'cyan',
      });
      if (bytes.length < 12) {
          return {
              valid: false,
              error: 'I-Format frame is too short to contain an ASDU header (minimum 12 bytes).',
              bytes,
              hex: formatHex(bytes),
              apduLength,
              format: 'I',
              sendSeq,
              recvSeq,
              segments,
          };
      }
      const typeId = bytes[6];
      const typeMeta = exports.IEC104_TYPE_IDS[typeId] ?? {
          name: `TYPE_${typeId}`,
          descEn: 'Custom / Unmapped TypeID',
          descZh: '自定义或未映射 TypeID',
      };
      const vsq = bytes[7];
      const isSequence = (vsq & 0x80) !== 0;
      const objectCount = vsq & 0x7f;
      const cotByte = bytes[8];
      const cot = cotByte & 0x3f;
      const cotNegative = (cotByte & 0x40) !== 0;
      const cotTest = (cotByte & 0x80) !== 0;
      const originatorAddress = bytes[9];
      const cotMeta = exports.IEC104_COTS[cot] ?? { en: `COT ${cot}`, zh: `传送原因 ${cot}` };
      const commonAddress = bytes[10] | (bytes[11] << 8);
      segments.push({
          start: 6,
          end: 6,
          label: 'TypeID',
          value: `${typeId} (${typeMeta.name})`,
          hex: formatHex([typeId]),
          color: 'emerald',
      }, {
          start: 7,
          end: 7,
          label: 'VSQ',
          value: `SQ=${isSequence ? 1 : 0}, Count=${objectCount}`,
          hex: formatHex([vsq]),
          color: 'amber',
      }, {
          start: 8,
          end: 9,
          label: 'COT + Org',
          value: `COT=${cot} (${cotMeta.en}), Org=${originatorAddress}`,
          hex: formatHex(bytes.slice(8, 10)),
          color: 'violet',
      }, {
          start: 10,
          end: 11,
          label: 'Common Addr',
          value: `${commonAddress}`,
          hex: formatHex(bytes.slice(10, 12)),
          color: 'cyan',
      });
      // Parse Information Objects
      const objects = [];
      let offset = 12;
      let baseIoa = 0;
      if (isSequence && offset + 3 <= bytes.length) {
          baseIoa = bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16);
          segments.push({
              start: offset,
              end: offset + 2,
              label: 'Base IOA',
              value: `IOA ${baseIoa}`,
              hex: formatHex(bytes.slice(offset, offset + 3)),
              color: 'amber',
          });
          offset += 3;
      }
      for (let i = 0; i < objectCount && offset < bytes.length; i++) {
          const objStart = offset;
          let ioa;
          if (isSequence) {
              ioa = baseIoa + i;
          }
          else {
              if (offset + 3 > bytes.length)
                  break;
              ioa = bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16);
              offset += 3;
          }
          let value = '';
          let quality;
          let timestamp;
          if (typeId === 1 || typeId === 30) {
              if (offset >= bytes.length)
                  break;
              const siq = bytes[offset++];
              value = (siq & 0x01) ? 'ON (1)' : 'OFF (0)';
              quality = formatQds(siq & 0xf0);
              if (typeId === 30 && offset + 7 <= bytes.length) {
                  const ts = decodeCp56Time2a(bytes.slice(offset, offset + 7));
                  timestamp = ts.isoString;
                  offset += 7;
              }
          }
          else if (typeId === 3 || typeId === 31) {
              if (offset >= bytes.length)
                  break;
              const diq = bytes[offset++];
              const dpi = diq & 0x03;
              const states = ['Indeterminate (0)', 'OFF (1)', 'ON (2)', 'Indeterminate (3)'];
              value = states[dpi];
              quality = formatQds(diq & 0xf0);
              if (typeId === 31 && offset + 7 <= bytes.length) {
                  const ts = decodeCp56Time2a(bytes.slice(offset, offset + 7));
                  timestamp = ts.isoString;
                  offset += 7;
              }
          }
          else if (typeId === 9 || typeId === 11 || typeId === 34 || typeId === 35) {
              if (offset + 3 > bytes.length)
                  break;
              const raw16 = readInt16LE(bytes, offset);
              offset += 2;
              const qds = bytes[offset++];
              value =
                  typeId === 9 || typeId === 34
                      ? `${(raw16 / 32768).toFixed(5)} (raw ${raw16})`
                      : `${raw16}`;
              quality = formatQds(qds);
              if ((typeId === 34 || typeId === 35) && offset + 7 <= bytes.length) {
                  const ts = decodeCp56Time2a(bytes.slice(offset, offset + 7));
                  timestamp = ts.isoString;
                  offset += 7;
              }
          }
          else if (typeId === 13 || typeId === 36) {
              if (offset + 5 > bytes.length)
                  break;
              const flt = readFloat32LE(bytes, offset);
              offset += 4;
              const qds = bytes[offset++];
              value = Number.isFinite(flt) ? Number(flt.toPrecision(6)).toString() : String(flt);
              quality = formatQds(qds);
              if (typeId === 36 && offset + 7 <= bytes.length) {
                  const ts = decodeCp56Time2a(bytes.slice(offset, offset + 7));
                  timestamp = ts.isoString;
                  offset += 7;
              }
          }
          else if (typeId === 45) {
              if (offset >= bytes.length)
                  break;
              const sco = bytes[offset++];
              const scs = sco & 0x01;
              const se = (sco & 0x80) !== 0;
              value = `${scs ? 'ON (1)' : 'OFF (0)'} | ${se ? 'Select' : 'Execute'}`;
          }
          else if (typeId === 46) {
              if (offset >= bytes.length)
                  break;
              const dco = bytes[offset++];
              const dcs = dco & 0x03;
              const se = (dco & 0x80) !== 0;
              const states = ['Not permitted (0)', 'OFF (1)', 'ON (2)', 'Not permitted (3)'];
              value = `${states[dcs]} | ${se ? 'Select' : 'Execute'}`;
          }
          else if (typeId === 100) {
              if (offset >= bytes.length)
                  break;
              const qoi = bytes[offset++];
              value = qoi === 20 ? 'QOI=20 (Station Interrogation)' : `QOI=${qoi}`;
          }
          else if (typeId === 103 && offset + 7 <= bytes.length) {
              const ts = decodeCp56Time2a(bytes.slice(offset, offset + 7));
              value = `Clock Sync -> ${ts.isoString}`;
              timestamp = ts.isoString;
              offset += 7;
          }
          else {
              // Fallback: consume remainder as raw info object bytes
              value = `Raw: ${formatHex(bytes.slice(offset))}`;
              offset = bytes.length;
          }
          objects.push({
              ioa,
              value,
              quality,
              timestamp,
              rawHex: formatHex(bytes.slice(objStart, offset)),
          });
          segments.push({
              start: objStart,
              end: offset - 1,
              label: `IOA ${ioa}`,
              value: timestamp ? `${value} @ ${timestamp}` : value,
              hex: formatHex(bytes.slice(objStart, offset)),
              color: i % 2 === 0 ? 'emerald' : 'rose',
          });
      }
      return {
          valid: true,
          bytes,
          hex: formatHex(bytes),
          apduLength,
          format: 'I',
          sendSeq,
          recvSeq,
          asdu: {
              typeId,
              typeName: typeMeta.name,
              typeDescEn: typeMeta.descEn,
              typeDescZh: typeMeta.descZh,
              vsq,
              isSequence,
              objectCount,
              cot,
              cotNameEn: cotMeta.en,
              cotNameZh: cotMeta.zh,
              cotNegative,
              cotTest,
              originatorAddress,
              commonAddress,
              objects,
          },
          segments,
      };
  }
  
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exports;
  } else {
    root.ScadaIec104 = exports;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
