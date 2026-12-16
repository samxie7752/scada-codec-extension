# SCADA Codec – Quick OPC UA & Modbus Decoder (Chrome Extension)

**English** | [简体中文](./README.zh-CN.md)

A lightweight, **100% browser-local** Manifest V3 Chrome extension for SCADA, PLC, and Industrial IoT (IIoT) engineers. Decode **OPC UA StatusCodes** (hex & negative Int32 logs) and **Modbus RTU/TCP Float32 / CRC-16** frames completely offline, or right-click selected hex on any webpage to open full visual SVG decoders on **[scadacodec.com](https://scadacodec.com/)**.

> **Install in 1 Click (Free · Chrome / Edge / Brave):**
> **[SCADA Codec on Chrome Web Store](https://chromewebstore.google.com/detail/dapgebianmlhhjemifmilgoalkjoagdp)**

---

## Features

- **Offline OPC UA StatusCode Decoder (58 curated codes built-in)**
  - Accepts 32-bit hex (`0x80340000`), negative signed Int32 from `.NET` / Java logs (`-2144075776`), or symbolic names (`Bad_NodeIdUnknown`).
  - Highlights hidden lower-16-bit flags such as **Bit 7 Queue Overflow** (`0x00000480`) and **LimitBits**.
- **Offline Modbus Float32 & CRC-16 Decoder**
  - Paste 4-byte hex (e.g. `80 00 43 66`) to compare all 4 IEEE 754 Float32 byte orders (**`ABCD`**, **`CDAB`** word-swap, **`BADC`**, **`DCBA`**) side-by-side.
  - Paste full Modbus RTU/TCP frames to verify **`CRC-16/MODBUS` (`0xA001`, low-byte-first)** and look up **Exception Codes `0x01–0x0B`**.
- **Right-Click Context Menu Lookup**
  - Highlight any error code or hex frame in Grafana, Kibana, GitHub Issues, or Wireshark text exports → Right-click → **SCADA Codec** → jump straight to the matching visual SVG decoder on `scadacodec.com`.
- **Native Bilingual UI (`en` + `zh_CN`)**
  - Auto-follows browser locale via Chrome `_locales`, with a 1-click **EN / 中文** toggle in the popup header.

---

## Privacy & Minimal Permissions

This extension is built for strict OT/industrial security standards:
- Requests **ONLY** the `"contextMenus"` permission.
- **No** `tabs`, `<all_urls>`, `host_permissions`, `cookies`, or content script injection.
- **Zero** telemetry, analytics, or server uploads — all popup decoding runs 100% offline.

---

## Install Locally (Developer Mode)

1. Clone this repository:
   ```bash
   git clone https://github.com/samxie7752/scada-codec-extension.git
   ```
2. Open `chrome://extensions/` in Chrome (or Edge / Brave).
3. Enable **Developer mode** (top-right).
4. Click **Load unpacked** and select the cloned `scada-codec-extension` folder.

---

## Companion Projects

- **Online Visual SVG Tools:** [scadacodec.com](https://scadacodec.com/) (OPC UA, Modbus RTU/TCP, IEC 60870-5-104 / CP56Time2a, 4–20 mA PLC Scaling)
- **Field Cheatsheet Repo:** [industrial-protocol-cheatsheet](https://github.com/samxie7752/industrial-protocol-cheatsheet)

Licensed under [MIT](./LICENSE).
