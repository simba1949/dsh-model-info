# dsh-model-info 0.0.7 测试报告

## 环境与结论

- 测试日期：2026-12-25（Asia/Shanghai）。
- 源码版本：`0.0.7`，`package.json` 与 `dsh.version` 一致。工作分支为 `feature-0.0.7`。
- 环境：Windows，DeepSeek Harness Desktop 与内置 CLI `0.3.0-rc.5`，Node.js `v24.18.0`，npm `12.2.3`，内置 pnpm `11.28.5`。
- `npm run check` 通过，`npm test` 48 项全部通过，`npm pack --dry-run --json` 包含 7 个发布文件。
- Desktop 和 Web 均在隔离 profile 中安装 0.0.7 并完成实际界面操作。两个 profile 的 7 个发布文件都与工作区 SHA-256 一致。

## 自动化与打包

| 检查 | 结果 |
| --- | --- |
| `npm run check` | 通过 |
| `npm test` | 48 项通过，失败 0 |
| `npm pack --dry-run --json` | 通过，版本 0.0.7，7 个文件；压缩 214,209 B，解压 334,984 B |
| `git diff --check` | 通过 |

## DeepSeek Harness 界面验证

Desktop 与 Web 使用隔离的 `fixture-gateway` 模型目录和本机 loopback 模拟服务验证。模型选项包含 Alpha 的 `Off`、`Low`、`High`、`Max`，Gamma 的 `Off`、`Low`、`High`，Beta 与 Delta 不提供 `Off`。

- `Tab` 可确认当前聚焦档位。模拟服务首次拒绝 Alpha 的 `Off` 后，界面保留焦点并显示失败提示，再按 `Tab` 重试成功。
- 当前档位为默认 `Off` 且会话未保存等级时，切换到支持 `Off` 的 Gamma 仍提交 `Off`。切换到不支持 `Off` 的 Beta 后回退到 `Low`。
- 从 Alpha 的 `Max` 切到 Beta 时降到 `High`。Delta 首次拒绝 `High` 后，插件重试 `Low` 并成功。
- Desktop 与 Web 的 Alpha `Off` 请求均省略 `reasoning_effort`，本机模拟服务返回 `RC5_FIX_OK`。

![DeepSeek Harness 0.3.0-rc.5 Desktop 中的模型菜单与 Off 档](./screenshots/0.0.7-rc5-desktop.png)

截图在 2026-12-25 15:50（Asia/Shanghai）从完成态的 Desktop 菜单捕获。图中的 Fixture Gateway 和模型只用于隔离测试，实际请求发送到本机模拟服务。

## 代码审查

使用 Open Code Review 委托模式审查提交前工作区。OCR 覆盖 `client.js`、`package.json` 和两个测试文件，共 4 个可审文件。README、测试报告和 PNG 截图因格式不受 OCR 支持而排除，另行人工检查。总计 7 个变更文件全部审查，跳过 0 个。没有未解决的高、中级问题。

审查重点包括默认和显式 `Off` 的继承、目标能力降档、`Tab` 保存失败后的焦点与重试、官方 DeepSeek 路由行为、版本号同步及打包配置。
