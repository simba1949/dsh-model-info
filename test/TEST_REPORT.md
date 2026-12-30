# dsh-model-info 0.0.8 测试报告

## 环境与结论

- 测试日期：2026-12-30（Asia/Shanghai）。
- 源码版本：`0.0.8`，`package.json` 的 `version` 与 `dsh.version` 一致，`engines.dsh` 调整为 `>=0.3.0-rc.2 <0.5.0-0`。工作分支为 `feature-0.0.8`。
- 环境：Windows，DeepSeek Harness Desktop 与内置 CLI `0.4.0-rc.2`（内置 Node.js `24.22.3`、pnpm `11.28.5`），宿主机 Node.js `v24.18.0`。
- `npm run check` 通过，`npm test` 49 项全部通过，`npm pack --dry-run --json` 包含 7 个发布文件。
- 已在隔离的 `DSH_HOME` 中使用打包后的 `dsh-model-info-0.0.8.tgz` 安装至 DeepSeek Harness `0.4.0-rc.2` `web` profile（无需版本豁免），7 个已安装文件与工作区字节完全一致，并完成启动图谱、bundle 响应与无头浏览器端到端验证。

## 自动化与打包

| 检查 | 结果 |
| --- | --- |
| `npm run check` | 通过 |
| `npm test` | 49 项通过，失败 0 |
| `npm pack --dry-run --json` | 通过，版本 `0.0.8`，7 个文件；压缩 `214,290 B`，解压 `333,885 B` |
| `git diff --check` | 通过 |

## DeepSeek Harness 0.4.0-rc.2 适配验证

在隔离 `DSH_HOME` 中通过 `dsh plugin --profile web add dsh-model-info-0.0.8.tgz` 安装，搭配本机 loopback 模拟 OpenAI 协议服务与 `fixture-gateway` / `local-cli-fixture` 目录启动 `dsh --profile web`，使用无头 Chrome 通过 CDP 逐项核验：

- **兼容性与模块图谱**：`evaluatePluginCompatibility` 直接放行 `0.0.8`；`window.__DSH_BOOT__` 的 `release.version` 为 `0.4.0-rc.2`，`@deepseek-ai/dsh-client-ui-primitives` 在模块图谱中位于 `dsh-model-info` 之前，单包及批次 bundle 均返回 HTTP 200。
- **未选模型直达入口（`NativePickerBridge`）**：未选模型点击「请选择模型」时，原生菜单被替换为双栏目录（宽 600px），`MenuSurface` 的 `data-menu-material="translucent"` 材质层 `<div aria-hidden="true">` 保持可见且未覆盖为不透明背景；点击目录内非焦点标题区域不会因失焦误关菜单。
- **根菜单与 `MenuSurface`**：选中 Alpha 后打开根菜单，`MenuSurface` 半透明材质保留；原生「模型」与「推理等级」两行被正确隐藏并禁用，插件入口与原生「智能体团队协作」并存。
- **推理等级与 `Tab` 确认**：Alpha 展示 `Off`、`Low`、`High`、`Max`，按 `Tab` 可确认 `Max` 并关闭菜单。
- **CLI 开关与模型切换降档**：`Local CLI Fixture` 默认隐藏，勾选「显示 CLI 供应商」后显示；从 `Alpha (Max)` 切到仅支持 `Low` / `High` 的 `Beta` 后，推理等级自动降档为 `High`。
- **智能体团队协作开启状态（`0.4.0-rc.2` 新增 `teamIcon` 插槽）**：开启团队协作后，触发按钮正确展示插件蓝色团队图标；原生 `teamIcon` 与原生 `triggerCaption` 均被隐藏（无重复团队图标、无重复推理等级），加载指示器 `StateDot`（带 `data-state`）不被误隐藏。
- **运行时错误检查**：页面未捕获异常为 0，`[dsh-model-info]` 控制台警告为 0。

### 界面截图

待用户提供。

## 代码审查

使用 Open Code Review 委托模式审查提交前工作区，覆盖全部 5 个可审文件（`client.js`、`package.json` 及 3 个测试文件，`coverage_rate` 100%，跳过 0），2 个 Markdown 文件（`README.md`、`test/TEST_REPORT.md`）因扩展名排除另行人工检查。

- 已修复审查发现的 Medium 级问题：`NativePickerContent` 的 `onMouseDown` 改为与宿主 `ModelSelect` 一致，对 `button` 及非文本输入区域（含复选框）调用 `preventDefault()`，避免 WebKit/Safari 下点击目录按钮或 CLI 复选框时触发 `blur(relatedTarget: null)` 提前关闭菜单，并补充对应单元测试与实机验证。
- 已同步调整 `.dsh-mi-providers` 列分隔线为 `--dsw-alias-border-l2`。
- 修复后已重跑 `npm run check`、`npm test`（49/49 通过）与隔离 DSH `0.4.0-rc.2` 无头浏览器端到端验证，无未解决的高、中级问题。
