'use strict';

(function (root) {
  const MODBUS_FUNCTIONS = {
    1: { en: 'Read Coils', zh: '读线圈状态 (0x01)' },
    2: { en: 'Read Discrete Inputs', zh: '读离散输入 (0x02)' },
    3: { en: 'Read Holding Registers', zh: '读保持寄存器 (0x03)' },
    4: { en: 'Read Input Registers', zh: '读输入寄存器 (0x04)' },
    5: { en: 'Write Single Coil', zh: '写单个线圈 (0x05)' },
    6: { en: 'Write Single Register', zh: '写单个保持寄存器 (0x06)' },
    15: { en: 'Write Multiple Coils', zh: '写多个线圈 (0x0F)' },
    16: { en: 'Write Multiple Registers', zh: '写多个保持寄存器 (0x10)' },
  };

  const MODBUS_FRAME_SAMPLES = [
    { label: 'RTU FC03 Req', hex: '01 03 00 00 00 02 C4 0B', expectCrcValid: true },
    { label: 'RTU FC03 Resp (23.5f)', hex: '01 03 04 41 BC 00 00 2F EB', expectCrcValid: true },
    { label: 'TCP Exception 0x0B', hex: '00 01 00 00 00 03 01 83 0B' },
    { label: 'RTU Bad CRC', hex: '01 03 00 00 00 02 FF FF', expectCrcValid: false },
    { label: 'RTU FC16 Write', hex: '01 10 00 01 00 02 04 00 0A 01 02 92 30', expectCrcValid: true },
  ];

  function createModbusDecoder(deps) {
    const { parseHexBytes, formatHex, calcModbusCrc16, MODBUS_EXCEPTIONS } = deps;

    function rtuLengthStatus(receivedLength, expectedLength) {
        if (receivedLength < expectedLength)
            return 'short';
        if (receivedLength > expectedLength)
            return 'extra';
        return 'length_ok';
    }
    function computeRtuCrcLengthDiagnostic(bytes, isException, baseFc, directionHint) {
        const receivedLength = bytes.length;
        if (isException) {
            const expectedLength = 5;
            return {
                status: rtuLengthStatus(receivedLength, expectedLength),
                receivedLength,
                expectedLength,
            };
        }
        if (baseFc === 5 || baseFc === 6) {
            const expectedLength = 8;
            return {
                status: rtuLengthStatus(receivedLength, expectedLength),
                receivedLength,
                expectedLength,
            };
        }
        if (baseFc === 15 || baseFc === 16) {
            if (directionHint === 'response' || receivedLength <= 8) {
                const expectedLength = 8;
                return {
                    status: rtuLengthStatus(receivedLength, expectedLength),
                    receivedLength,
                    expectedLength,
                };
            }
            const declaredByteCount = bytes[6];
            const expectedLength = 9 + declaredByteCount;
            return {
                status: rtuLengthStatus(receivedLength, expectedLength),
                receivedLength,
                expectedLength,
                declaredByteCount,
            };
        }
        if (baseFc === 1 || baseFc === 2 || baseFc === 3 || baseFc === 4) {
            const isRegisterFc = baseFc === 3 || baseFc === 4;
            const isReasonableByteCount = (bc) => isRegisterFc ? bc >= 2 && bc <= 250 && bc % 2 === 0 : bc >= 1 && bc <= 250;
            if (directionHint === 'response') {
                const declaredByteCount = receivedLength >= 3 ? bytes[2] : undefined;
                const expectedLength = declaredByteCount !== undefined ? 5 + declaredByteCount : 8;
                return {
                    status: rtuLengthStatus(receivedLength, expectedLength),
                    receivedLength,
                    expectedLength,
                    ...(declaredByteCount !== undefined ? { declaredByteCount } : {}),
                };
            }
            if (directionHint === 'request') {
                const expectedLength = 8;
                return {
                    status: rtuLengthStatus(receivedLength, expectedLength),
                    receivedLength,
                    expectedLength,
                };
            }
            // Auto direction: non-8-byte frames with a plausible response Byte Count are diagnosed as responses
            if (receivedLength !== 8 && receivedLength >= 4 && isReasonableByteCount(bytes[2])) {
                const declaredByteCount = bytes[2];
                const expectedLength = 5 + declaredByteCount;
                return {
                    status: rtuLengthStatus(receivedLength, expectedLength),
                    receivedLength,
                    expectedLength,
                    declaredByteCount,
                };
            }
            const expectedLength = 8;
            const diagnostic = {
                status: rtuLengthStatus(receivedLength, expectedLength),
                receivedLength,
                expectedLength,
            };
            if (receivedLength === 8 &&
                bytes.length >= 3 &&
                isReasonableByteCount(bytes[2]) &&
                5 + bytes[2] > 8) {
                diagnostic.possibleClippedResponseExpectedLength = 5 + bytes[2];
            }
            return diagnostic;
        }
        const expectedLength = 8;
        return {
            status: rtuLengthStatus(receivedLength, expectedLength),
            receivedLength,
            expectedLength,
        };
    }
    function decodeModbusFrame(rawHex, mode = 'auto', directionHint = 'auto') {
        const bytes = parseHexBytes(rawHex);
        if (!bytes || bytes.length < 4) {
            return {
                valid: false,
                error: 'Modbus frame requires at least 4 bytes.',
                protocol: mode === 'tcp' ? 'TCP' : 'RTU',
                direction: 'Request',
                bytes: bytes ?? [],
                hex: bytes ? formatHex(bytes) : '',
                unitId: 0,
                functionCode: 0,
                functionNameEn: '',
                functionNameZh: '',
                isException: false,
                registers: [],
                segments: [],
            };
        }
        // Auto-detect TCP vs RTU: check valid RTU CRC-16 first (a valid 16-bit CRC match is decisive
        // against coincidental RTU frames like "01 03 00 00 00 02 C4 0B" whose addr=0000, qty=0002),
        // and note real Modbus TCP MBAP length is always >= 3 (UnitID + FC + >=1 data byte).
        let protocol;
        if (mode === 'tcp') {
            protocol = 'TCP';
        }
        else if (mode === 'rtu') {
            protocol = 'RTU';
        }
        else {
            let hasValidRtuCrc = false;
            if (bytes.length >= 5) {
                const checkCrc = calcModbusCrc16(bytes.slice(0, bytes.length - 2));
                hasValidRtuCrc =
                    bytes[bytes.length - 2] === checkCrc.lowByte &&
                        bytes[bytes.length - 1] === checkCrc.highByte;
            }
            const protoId = bytes.length >= 9 ? (bytes[2] << 8) | bytes[3] : -1;
            const mbapLen = bytes.length >= 9 ? (bytes[4] << 8) | bytes[5] : -1;
            if (!hasValidRtuCrc && protoId === 0 && mbapLen >= 3 && bytes.length === 6 + mbapLen) {
                protocol = 'TCP';
            }
            else {
                protocol = 'RTU';
            }
        }
        const segments = [];
        let unitId = 0;
        let transactionId;
        let protocolId;
        let mbapLength;
        let pduStart = 1;
        let pduEnd = bytes.length; // exclusive
        let crcValid;
        let crcReceivedHex;
        let crcExpectedHex;
        if (protocol === 'TCP') {
            if (bytes.length < 8) {
                return {
                    valid: false,
                    error: 'Modbus TCP frame requires at least 8 bytes (7-byte MBAP header + Function Code).',
                    protocol: 'TCP',
                    direction: 'Request',
                    bytes,
                    hex: formatHex(bytes),
                    unitId: 0,
                    functionCode: 0,
                    functionNameEn: '',
                    functionNameZh: '',
                    isException: false,
                    registers: [],
                    segments: [],
                };
            }
            transactionId = (bytes[0] << 8) | bytes[1];
            protocolId = (bytes[2] << 8) | bytes[3];
            mbapLength = (bytes[4] << 8) | bytes[5];
            if (protocolId !== 0) {
                return {
                    valid: false,
                    error: `Invalid Modbus TCP MBAP Protocol ID: expected 0x0000, got 0x${protocolId.toString(16).toUpperCase().padStart(4, '0')}.`,
                    protocol: 'TCP',
                    direction: 'Request',
                    bytes,
                    hex: formatHex(bytes),
                    transactionId,
                    protocolId,
                    mbapLength,
                    unitId: 0,
                    functionCode: 0,
                    functionNameEn: '',
                    functionNameZh: '',
                    isException: false,
                    registers: [],
                    segments: [],
                };
            }
            if (mbapLength < 2 || bytes.length !== 6 + mbapLength) {
                return {
                    valid: false,
                    error: `Modbus TCP MBAP Length mismatch: header declares ${mbapLength} bytes (expects ${6 + mbapLength} total), got ${bytes.length} bytes.`,
                    protocol: 'TCP',
                    direction: 'Request',
                    bytes,
                    hex: formatHex(bytes),
                    transactionId,
                    protocolId,
                    mbapLength,
                    unitId: 0,
                    functionCode: 0,
                    functionNameEn: '',
                    functionNameZh: '',
                    isException: false,
                    registers: [],
                    segments: [],
                };
            }
            unitId = bytes[6];
            pduStart = 7;
            pduEnd = bytes.length;
            segments.push({
                start: 0,
                end: 1,
                label: 'Trans ID',
                value: `0x${formatHex(bytes.slice(0, 2)).replace(' ', '')} (${transactionId})`,
                hex: formatHex(bytes.slice(0, 2)),
                color: 'slate',
            }, {
                start: 2,
                end: 3,
                label: 'Proto ID',
                value: `${protocolId} (Modbus)`,
                hex: formatHex(bytes.slice(2, 4)),
                color: 'slate',
            }, {
                start: 4,
                end: 5,
                label: 'Length',
                value: `${mbapLength} bytes`,
                hex: formatHex(bytes.slice(4, 6)),
                color: 'slate',
            }, {
                start: 6,
                end: 6,
                label: 'Unit ID',
                value: `Slave #${unitId}`,
                hex: formatHex([unitId]),
                color: 'cyan',
            });
        }
        else {
            if (bytes.length < 5) {
                return {
                    valid: false,
                    error: 'Modbus RTU frame requires at least 5 bytes (Unit ID + FC + Data + 2-byte CRC).',
                    protocol: 'RTU',
                    direction: 'Request',
                    bytes,
                    hex: formatHex(bytes),
                    unitId: 0,
                    functionCode: 0,
                    functionNameEn: '',
                    functionNameZh: '',
                    isException: false,
                    registers: [],
                    segments: [],
                };
            }
            unitId = bytes[0];
            pduStart = 1;
            pduEnd = bytes.length - 2;
            const expected = calcModbusCrc16(bytes.slice(0, pduEnd));
            const recvLow = bytes[bytes.length - 2];
            const recvHigh = bytes[bytes.length - 1];
            crcValid = recvLow === expected.lowByte && recvHigh === expected.highByte;
            crcReceivedHex = formatHex([recvLow, recvHigh]);
            crcExpectedHex = expected.hexWireOrder;
            segments.push({
                start: 0,
                end: 0,
                label: 'Slave ID',
                value: `Unit #${unitId}`,
                hex: formatHex([unitId]),
                color: 'cyan',
            });
        }
        const rawFc = bytes[pduStart];
        const isException = (rawFc & 0x80) !== 0;
        const baseFc = isException ? rawFc & 0x7f : rawFc;
        const fcMeta = MODBUS_FUNCTIONS[baseFc] ?? {
            en: `Function 0x${formatHex([baseFc])}`,
            zh: `功能码 0x${formatHex([baseFc])}`,
        };
        segments.push({
            start: pduStart,
            end: pduStart,
            label: isException ? 'Exception FC' : 'Func Code',
            value: isException
                ? `0x${formatHex([rawFc])} (Error on FC ${baseFc})`
                : `0x${formatHex([baseFc])} (${fcMeta.en})`,
            hex: formatHex([rawFc]),
            color: isException ? 'rose' : 'emerald',
        });
        const dataBytes = bytes.slice(pduStart + 1, pduEnd);
        let direction = 'Request';
        let exceptionCode;
        let exceptionMeta;
        let startAddress;
        let quantity;
        let byteCount;
        const registers = [];
        let coils;
        if (isException && dataBytes.length >= 1) {
            direction = 'Exception';
            exceptionCode = dataBytes[0];
            exceptionMeta = MODBUS_EXCEPTIONS[exceptionCode];
            segments.push({
                start: pduStart + 1,
                end: pduStart + 1,
                label: 'Exception Code',
                value: exceptionMeta
                    ? `0x${formatHex([exceptionCode])} (${exceptionMeta.nameEn})`
                    : `0x${formatHex([exceptionCode])}`,
                hex: formatHex([exceptionCode]),
                color: 'rose',
            });
        }
        else if (baseFc === 3 || baseFc === 4) {
            // Distinguish Request (4 bytes: startAddr + qty) vs Response (1 byteCount + N data bytes)
            const looksLikeResponse = dataBytes.length >= 3 && dataBytes[0] === dataBytes.length - 1 && dataBytes[0] % 2 === 0;
            const isResp = directionHint === 'response' || (directionHint === 'auto' && looksLikeResponse);
            if (isResp && dataBytes.length >= 3) {
                direction = 'Response';
                byteCount = dataBytes[0];
                segments.push({
                    start: pduStart + 1,
                    end: pduStart + 1,
                    label: 'Byte Count',
                    value: `${byteCount} bytes (${byteCount / 2} regs)`,
                    hex: formatHex([byteCount]),
                    color: 'amber',
                });
                for (let i = 0; i + 1 < byteCount && 1 + i + 1 < dataBytes.length; i += 2) {
                    const hi = dataBytes[1 + i];
                    const lo = dataBytes[1 + i + 1];
                    const uint16 = (hi << 8) | lo;
                    const int16 = uint16 >= 0x8000 ? uint16 - 0x10000 : uint16;
                    const regIdx = i / 2;
                    registers.push({
                        index: regIdx,
                        hex: formatHex([hi, lo]).replace(' ', ''),
                        uint16,
                        int16,
                        binary: uint16.toString(2).padStart(16, '0'),
                    });
                    segments.push({
                        start: pduStart + 2 + i,
                        end: pduStart + 3 + i,
                        label: `Reg[${regIdx}]`,
                        value: `0x${formatHex([hi, lo]).replace(' ', '')} (${uint16})`,
                        hex: formatHex([hi, lo]),
                        color: regIdx % 2 === 0 ? 'violet' : 'cyan',
                    });
                }
            }
            else if (dataBytes.length >= 4) {
                direction = 'Request';
                startAddress = (dataBytes[0] << 8) | dataBytes[1];
                quantity = (dataBytes[2] << 8) | dataBytes[3];
                segments.push({
                    start: pduStart + 1,
                    end: pduStart + 2,
                    label: 'Start Addr',
                    value: `${startAddress} (0x${startAddress.toString(16).toUpperCase().padStart(4, '0')})`,
                    hex: formatHex(dataBytes.slice(0, 2)),
                    color: 'amber',
                }, {
                    start: pduStart + 3,
                    end: pduStart + 4,
                    label: 'Quantity',
                    value: `${quantity} registers`,
                    hex: formatHex(dataBytes.slice(2, 4)),
                    color: 'violet',
                });
            }
        }
        else if (baseFc === 1 || baseFc === 2) {
            // Disambiguate 4-byte FC01/02 Request (StartAddr=0x03xx, Qty=1..2000) from 3-byte Coil Response (ByteCount=3)
            const maybeQty = dataBytes.length === 4 ? (dataBytes[2] << 8) | dataBytes[3] : -1;
            const looksLikeCoilRequest = dataBytes.length === 4 && maybeQty >= 1 && maybeQty <= 2000;
            const looksLikeResponse = dataBytes.length >= 2 && dataBytes[0] === dataBytes.length - 1 && !looksLikeCoilRequest;
            const isResp = directionHint === 'response' || (directionHint === 'auto' && looksLikeResponse);
            if (isResp && dataBytes.length >= 2) {
                direction = 'Response';
                byteCount = dataBytes[0];
                coils = [];
                for (let i = 0; i < byteCount && 1 + i < dataBytes.length; i++) {
                    const b = dataBytes[1 + i];
                    for (let bit = 0; bit < 8; bit++) {
                        coils.push(((b >>> bit) & 1) === 1);
                    }
                }
                segments.push({
                    start: pduStart + 1,
                    end: pduStart + 1,
                    label: 'Byte Count',
                    value: `${byteCount} bytes`,
                    hex: formatHex([byteCount]),
                    color: 'amber',
                }, {
                    start: pduStart + 2,
                    end: pduEnd - 1,
                    label: 'Coil Bits',
                    value: coils.slice(0, 16).map((c) => (c ? '1' : '0')).join(''),
                    hex: formatHex(dataBytes.slice(1)),
                    color: 'violet',
                });
            }
            else if (dataBytes.length >= 4) {
                direction = 'Request';
                startAddress = (dataBytes[0] << 8) | dataBytes[1];
                quantity = (dataBytes[2] << 8) | dataBytes[3];
                segments.push({
                    start: pduStart + 1,
                    end: pduStart + 2,
                    label: 'Start Addr',
                    value: `${startAddress}`,
                    hex: formatHex(dataBytes.slice(0, 2)),
                    color: 'amber',
                }, {
                    start: pduStart + 3,
                    end: pduStart + 4,
                    label: 'Quantity',
                    value: `${quantity} coils`,
                    hex: formatHex(dataBytes.slice(2, 4)),
                    color: 'violet',
                });
            }
        }
        else if (baseFc === 6 && dataBytes.length >= 4) {
            direction = directionHint === 'response' ? 'Response' : 'Request';
            startAddress = (dataBytes[0] << 8) | dataBytes[1];
            const uint16 = (dataBytes[2] << 8) | dataBytes[3];
            const int16 = uint16 >= 0x8000 ? uint16 - 0x10000 : uint16;
            registers.push({
                index: 0,
                hex: formatHex(dataBytes.slice(2, 4)).replace(' ', ''),
                uint16,
                int16,
                binary: uint16.toString(2).padStart(16, '0'),
            });
            segments.push({
                start: pduStart + 1,
                end: pduStart + 2,
                label: 'Reg Addr',
                value: `${startAddress}`,
                hex: formatHex(dataBytes.slice(0, 2)),
                color: 'amber',
            }, {
                start: pduStart + 3,
                end: pduStart + 4,
                label: 'Value',
                value: `${uint16} (0x${formatHex(dataBytes.slice(2, 4)).replace(' ', '')})`,
                hex: formatHex(dataBytes.slice(2, 4)),
                color: 'violet',
            });
        }
        else if (baseFc === 16 && dataBytes.length >= 4) {
            startAddress = (dataBytes[0] << 8) | dataBytes[1];
            quantity = (dataBytes[2] << 8) | dataBytes[3];
            if (dataBytes.length >= 7) {
                direction = 'Request';
                byteCount = dataBytes[4];
                segments.push({
                    start: pduStart + 1,
                    end: pduStart + 2,
                    label: 'Start Addr',
                    value: `${startAddress}`,
                    hex: formatHex(dataBytes.slice(0, 2)),
                    color: 'amber',
                }, {
                    start: pduStart + 3,
                    end: pduStart + 4,
                    label: 'Quantity',
                    value: `${quantity} regs`,
                    hex: formatHex(dataBytes.slice(2, 4)),
                    color: 'violet',
                }, {
                    start: pduStart + 5,
                    end: pduStart + 5,
                    label: 'Byte Count',
                    value: `${byteCount} bytes`,
                    hex: formatHex([byteCount]),
                    color: 'amber',
                });
                for (let i = 0; i + 1 < byteCount && 5 + i + 1 < dataBytes.length; i += 2) {
                    const hi = dataBytes[5 + i];
                    const lo = dataBytes[5 + i + 1];
                    const uint16 = (hi << 8) | lo;
                    const int16 = uint16 >= 0x8000 ? uint16 - 0x10000 : uint16;
                    const regIdx = i / 2;
                    registers.push({
                        index: regIdx,
                        hex: formatHex([hi, lo]).replace(' ', ''),
                        uint16,
                        int16,
                        binary: uint16.toString(2).padStart(16, '0'),
                    });
                    segments.push({
                        start: pduStart + 6 + i,
                        end: pduStart + 7 + i,
                        label: `Reg[${regIdx}]`,
                        value: `${uint16}`,
                        hex: formatHex([hi, lo]),
                        color: regIdx % 2 === 0 ? 'emerald' : 'cyan',
                    });
                }
            }
            else {
                direction = 'Response';
                segments.push({
                    start: pduStart + 1,
                    end: pduStart + 2,
                    label: 'Start Addr',
                    value: `${startAddress}`,
                    hex: formatHex(dataBytes.slice(0, 2)),
                    color: 'amber',
                }, {
                    start: pduStart + 3,
                    end: pduStart + 4,
                    label: 'Written Qty',
                    value: `${quantity} regs`,
                    hex: formatHex(dataBytes.slice(2, 4)),
                    color: 'emerald',
                });
            }
        }
        else if (dataBytes.length > 0) {
            segments.push({
                start: pduStart + 1,
                end: pduEnd - 1,
                label: 'PDU Data',
                value: formatHex(dataBytes),
                hex: formatHex(dataBytes),
                color: 'amber',
            });
        }
        if (protocol === 'RTU') {
            segments.push({
                start: bytes.length - 2,
                end: bytes.length - 1,
                label: crcValid ? 'CRC-16 ✓' : 'CRC-16 ✗',
                value: crcValid ? `Valid (${crcReceivedHex})` : `Got ${crcReceivedHex}, expected ${crcExpectedHex}`,
                hex: crcReceivedHex ?? '',
                color: crcValid ? 'emerald' : 'rose',
            });
        }
        const rtuCrcDiagnostic = protocol === 'RTU' && crcValid === false
            ? computeRtuCrcLengthDiagnostic(bytes, isException, baseFc, directionHint)
            : undefined;
        return {
            valid: true,
            protocol,
            direction,
            bytes,
            hex: formatHex(bytes),
            unitId,
            transactionId,
            protocolId,
            mbapLength,
            functionCode: baseFc,
            functionNameEn: fcMeta.en,
            functionNameZh: fcMeta.zh,
            isException,
            exceptionCode,
            exceptionNameEn: exceptionMeta?.nameEn,
            exceptionNameZh: exceptionMeta?.nameZh,
            exceptionFixEn: exceptionMeta?.fixEn,
            exceptionFixZh: exceptionMeta?.fixZh,
            crcValid,
            crcReceivedHex,
            crcExpectedHex,
            startAddress,
            quantity,
            byteCount,
            registers,
            coils,
            segments,
            ...(rtuCrcDiagnostic ? { rtuCrcDiagnostic } : {}),
        };
    }
    

    return {
      MODBUS_FUNCTIONS,
      MODBUS_FRAME_SAMPLES,
      rtuLengthStatus,
      computeRtuCrcLengthDiagnostic,
      decodeModbusFrame,
    };
  }

  const api = { createModbusDecoder, MODBUS_FUNCTIONS, MODBUS_FRAME_SAMPLES };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ScadaModbusDecoder = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
