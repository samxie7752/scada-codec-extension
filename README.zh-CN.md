# SCADA Codec – 工控协议离线速查解码器（Chrome 扩展）

[English](./README.md) | **简体中文**

专为 SCADA、PLC 与工业物联网（IIoT）工程师打造的 **100% 本地离线** Manifest V3 Chrome 扩展：无需联网即可使用 **OPC UA 状态码**、**Modbus RTU/TCP 报文与 Float32/CRC-16**、**IEC 60870-5-104 / CP56Time2a**、**4–20 mA 模拟量换算** 与 **RS-485 时序计算**，并支持任意网页划词右键直达 **[scadacodec.com](https://scadacodec.com/zh/)** 查看动态 SVG 图解。

> **一键安装（免费 · 支持 Chrome / Edge / Brave）：**
> **[前往 Chrome Web Store 安装 SCADA Codec 扩展](https://chromewebstore.google.com/detail/dapgebianmlhhjemifmilgoalkjoagdp)**

---

## 核心功能

- **离线 OPC UA 状态码速查（内置 58 个高频错误中英文修复指南）**
  - 支持十六进制（`0x80340000`）、日志负十进制（`-2144075776`）或精确符号名（`Bad_NodeIdUnknown`）。
  - 按 `InfoType=DataValue` 正确门控低 10 位标志位（避免误报 Overflow/Limit），正确显示 `Reserved` 严重级，并标出 **Bit 7 队列溢出丢数** 与限幅标志。
- **离线 Modbus RTU/TCP 报文与 Float32 字节序**
  - 自动识别 RTU/TCP、校验 `CRC-16/MODBUS`（`0xA001`，低字节在前）与 TCP MBAP 报头，解析方向、功能码名称、16 位寄存器与线圈。
  - 提供 RTU CRC 失败 **帧长度诊断**（过短/多余字节/疑似截短响应），并识别缺少末尾 CRC 的帧、提示应追加的线序 CRC。
  - 同屏对照 **`ABCD` / `CDAB`（字交换） / `BADC` / `DCBA`** 四种 IEEE 754 浮点结果，并解析 9 个标准 Modbus 异常码（`0x01`–`0x06`、`0x08`、`0x0A`、`0x0B`）。
- **离线 IEC 60870-5-104 / CP56Time2a 解析**
  - 解析 U / S / I 帧（APCI、ASDU、TypeID、VSQ、含 P/N 与 Test 标志的 COT、源发地址、公共地址、IOA、QDS、短浮点、时标）。
  - 支持 7 字节 CP56Time2a 时间戳双向编解码（含 IV / SU 标志位）。
- **4–20 mA / 0–20 mA / 0–10 V 模拟量换算**
  - 支持从现场信号、量程百分比、PLC 原始码值或工程物理量任选一种输入，实时输出四值；内置西门子 `0–27648`、罗克韦尔、12/16 位预设与 NAMUR NE43 故障带。
  - 生成西门子 SCL / IEC 61131-3 ST / Python 换算代码并支持一键复制。
- **RS-485 时序与网关超时计算**
  - 计算单字符时间、`t1.5`、`t3.5`、单次往返、整总线扫描周期、最大轮询频率，以及推荐网关串口超时与 TCP Port 502 主站超时。
- **任意网页划词右键直达**
  - 在 Grafana、Kibana、GitHub Issue 或 Wireshark 文本中选中状态码或十六进制报文 → 右键 → **SCADA Codec 工控解码** → 自动提取 token 并打开官网对应解码工具。
- **三语界面（`en` + `zh_CN` + `de`）**
  - 默认跟随浏览器界面语言，弹窗右上角支持 **EN / 中文 / DE** 一键切换；`_locales` 负责扩展名称、描述、动作标题与右键菜单文案。

---

## 隐私与极简权限承诺

- **仅申请唯一权限**：`"contextMenus"`（右键菜单）。
- **绝不申请** `tabs`、`<all_urls>`、`host_permissions`、`cookies`，不向网页注入任何脚本。
- **零上报、零追踪**：全部弹窗解码逻辑 100% 在本地离线执行，保护工业现场报文安全。
- `localStorage` 仅用于记住弹窗语言偏好。

---

## 本地加载体验

1. 克隆仓库：
   ```bash
   git clone https://github.com/samxie7752/scada-codec-extension.git
   ```
2. Chrome / Edge 地址栏打开 `chrome://extensions/` 并开启右上角 **开发者模式**；
3. 点击 **加载已解压的扩展程序**，选择本目录即可立即使用。

---

## 开发与测试

```bash
npm test           # Node 内置测试：OPC UA、Modbus、IEC 104、计算器、链接、语言包
npm run check:sync # 与 ../scada-codec 对比数据（也可传 --site /path/to/scada-codec）
npm run pack       # 生成 dist/scada-codec-extension-v<manifest.version>.zip
```

扩展测试零第三方依赖；`check:sync` 在找不到主站源码时会给出提示并跳过。

---

## 配套项目

- **在线动态 SVG 工具站**：[scadacodec.com/zh/](https://scadacodec.com/zh/)（OPC UA、Modbus、IEC 104 / CP56Time2a、4–20 mA 模拟量换算、RS-485 时序）
- **工控协议速查手册仓**：[industrial-protocol-cheatsheet](https://github.com/samxie7752/industrial-protocol-cheatsheet)

基于 [MIT 协议](./LICENSE) 开源。
