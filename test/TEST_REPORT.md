# dsh-model-info 测试报告

## 历史验证 0.1.0：供应商与模型目录

- `npm run check` 通过；`npm test` 35/35 通过。
- 在隔离的 Harness Web profile 中通过本地链接加载 0.1.0；安装文件与源码的 SHA-256 一致。
- 1200×800 预览显示双栏；480×800 显示供应商页和模型页，返回按钮可用。
- 验证局部搜索无结果提示、跨供应商搜索、Enter 选择，以及底栏模型和推理等级更新。未发送消息。
- 源码 `client.js` SHA-256：`F559A3FA0A2AAD8372556D88594CFE3A207A866B422F99D4DD7974A117B5ED39`。
- 未操作正在执行任务的 Desktop 窗口。隔离预览进程和 profile 已清理；现有 Desktop 安装未更新。
- Claude Code 校验失败：缺少 Claude 插件清单。Codex 安装需要插件市场及 Codex 插件格式；本项目依赖 Harness 的浏览器加载器和插槽，无法在两者中运行。

## 历史验证：等级过滤与团队状态

- `npm run check` 通过。
- 将 `client.js` 的 178 处 `var` 声明改为 `const` 或 `let`。
- `npm test` 通过，29/29。覆盖宿主模拟契约、DeepSeek 缺少等级及大小写和别名声明。
- 测试确认切换逻辑不访问本机存储。
- DeepSeek Harness Desktop 的插件链接指向当前源码，`client.js` 的 SHA-256 一致。
- 桌面菜单与实际供应商请求尚未复核。
- Claude Code 校验失败，缺少其插件清单。Codex 的安装入口要求插件市场。本项目使用 Harness 的 slot 和运行时接口，无法作为这两种宿主的插件运行。

## 历史记录

> 以下测试、截图与 SHA-256 来自早期源码。当前插件版本为 `0.0.1`。当前源码包含原生徽标、团队状态图标、推理等级保留和等级过滤，历史证据无法证明这些改动。

当前源码使用插件自己的推理菜单，等级选择提交给 Harness。新版菜单与实际请求参数尚未在桌面复核。

早期桌面可访问性树已读到「智能体团队协作：已开启」图标。图标末尾布局、关闭状态颜色、子会话状态和切换等级行为尚未在桌面复核。

测试日期：2026-12-16（Asia/Shanghai）  
测试对象：早期源码  
Harness：DeepSeek Harness Desktop `0.3.0-rc.2`  
Web GUI：`http://127.0.0.1:7647`  
Node.js：`v24.18.0`；npm：`12.2.3`  
操作系统：Windows  
测试方式：Node 单元测试 + 官方 CLI 安装/卸载 + 桌面端真实模型菜单操作 + Chromium 可访问性树读取 + 桌面截图。

## 一、结论摘要

| 项目 | 状态 | 说明 |
|---|---|---|
| 官方插件机制/slot/API 源码研究 | 已验证 | 直接读取安装包源码与 README，见 README 引用 |
| 项目安装与注册 | 已验证 | `dsh plugin --profile desktop add link:...` 退出码 0；profile 依赖与 `bundles` 均存在 |
| 官方 UI 启用/禁用 | 已验证 | Plugins 页开关真实改变 `bundles`；禁用回退原生标签，启用恢复增强标签 |
| 完整卸载 | 已验证 | `dsh plugin --profile desktop remove dsh-model-info` 退出码 0；依赖与 bundle 均移除；原生标签保留 |
| DeepSeek 模型展示 | 已验证（实时） | `DeepSeek 账号 · DeepSeek-V4.1-Flash · Max / High / Low` |
| 非 DeepSeek 模型展示 | 已验证（实时） | `zto · MiniMax-M3 · Off / Medium` |
| 切换模型后自动更新 | 已验证（实时） | DeepSeek ↔ MiniMax ↔ opencode-go，标签随原生选择变化 |
| 切换推理级别后自动更新 | 已验证（实时） | DeepSeek Low/High/Max；MiniMax Off/Medium |
| 日期缺失自动省略 | 已验证（实时） | 名称含 `1017` 的模型未显示 `1017`，`parts.date=''` |
| 无推理元数据时降级 | 已验证（实时） | opencode-go 的原生 `Default` 未出现在插件标签中 |
| 固定四段式 `供应商·模型名·日期·级别` | 仅离线验证 | 实时 Harness 官方目录不投影日期元数据；用 OpenAI/Anthropic/Google/DeepSeek 夹具验证解析器 |
| OpenAI 实时账户/模型 | 未验证 | 本机当前模型菜单未配置 OpenAI 模型；仅 provider-neutral 夹具测试通过 |
| Anthropic 实时账户/模型 | 未验证 | 同上，仅夹具测试通过 |
| Google 实时账户/模型 | 未验证 | 同上，仅夹具测试通过 |
| 日期真实来源接入 | 未验证（平台暂不提供） | DSH `0.3.0-rc.2` 的 `ModelCatalogModel` 不含日期字段；需官方目录/适配器扩展后才能实机展示 |
| 实际发送消息 | 未验证 | 自动点击发送前，CUA 报告 `USER_ACTIVE`（本机检测到其他用户输入），按工具规则停止合成输入，未强行发送；模型切换与渲染已验证 |
| 多版本 Harness / macOS / Linux / 其他浏览器 | 未验证 | 仅验证 Windows Desktop `0.3.0-rc.2` 的 Electron Chromium |
| 长文本截断/窄窗口视觉 | 未验证 | CSS 已实现省略号，但未做窄视口自动化截图对比 |

## 二、单元测试：12/12 通过

执行：

```powershell
cd D:\Workspace\Codebase\AI\DeepSeekHarness\dsh-model-info
npm run check
npm test
```

实际输出（节选）：

```text
> dsh-model-info check
> node --check index.js && node --check client.js

> dsh-model-info test
> node --test test/*.test.mjs

✔ DeepSeek: full four-field label and explicit Max effort from live state
✔ non-DeepSeek: provider-neutral OpenAI, Anthropic and Google fixtures
✔ reasoning: default effort, arbitrary effort ids, and state/model mismatch omission
✔ reasoning never comes from the model name or a prior selection
✔ date parsing: real formats only, strict calendar validation
✔ date metadata priority and invalid-first fallthrough
✔ date is omitted when metadata is absent, even if the model name contains digits
✔ field degradation omits only missing parts and leaves no placeholders or doubled separators
✔ malformed metadata cannot throw out of the formatter
✔ slot registration is minimal and cleans up
✔ style suppresses only the sibling native effort after an enriched trigger caption
✔ registration failure is swallowed so the native selector continues
ℹ tests 12
ℹ pass 12
ℹ fail 0
```

关键断言与实际值：

1. DeepSeek 全字段夹具：
   - provider `{id:'deepseek-account', name:'DeepSeek'}`，model `snapshot_date:'2025-12-14'`，efforts `low/high/max`，实时状态 `reasoningEffort:'max'`。
   - 期望并得到：`DeepSeek · DeepSeek-V4.1-Flash · 1214 · Max`。
   - 四个 parts 分别为 `DeepSeek / DeepSeek-V4.1-Flash / 1214 / Max`。
2. OpenAI 夹具：`released_at:'2025-11-20T16:30:00Z'`，状态 `high` → `OpenAI · GPT-5.2 · 1120 · High`。
3. Anthropic 夹具：`metadata.date:'2026-02-03'`，状态 `medium` → `Anthropic · Claude Sonnet Fixture · 0203 · Medium`。
4. Google 夹具：`metadata.released_at:'2026-04-05'`，状态 `high` → `Google · Gemini Fixture · 0405 · High`。
5. 默认 effort：无显式 state effort 时从 `model.reasoning.defaultEffort:'deep-think'` 映射 `efforts` 中的名称 → `Acme · Nova X · Deep Think`。
6. 旧/不匹配选择：state 指向 `other-model` → 只输出 `Acme · Nova X`，不继承推理级别。
7. 名称含 `max` 但无 `reasoning` 元数据：`Provider · Model Name Ends In Max`，不显示 Max。
8. 名称含 `1214` 但无日期字段：`OpenAI · GPT 1214 · Low`，`parts.date=''`。
9. 日期非法值全部省略或跳到下一候选：`2025-02-30`、`20250229`、`0230`、空值、对象、数组、布尔、NaN 均拒绝；闰年 `0229` 有效。
10. 畸形 Proxy 元数据不抛异常，返回空文本。
11. 槽注册只注入 `conversation.input.model.label`，调用一次 `register`，清理函数可执行。
12. `register` 抛错时 `apply` 不抛异常，并输出一次 `console.warn`。

测试文件 SHA-256：`36BEBBEB9F684821DC47FA1160A40463E055BE5D16AB379D173F35CB1D2FF0E1`。  
浏览器端源码 SHA-256：`8C0D41D3A7CF2E7440EBFD7CA153F723F0CAFFB9EC4A7141FAEA8288C1426F6A`。

## 三、桌面端实时验证

### 3.1 真实菜单与自动更新

使用 CUA 读取并操作 Harness 原生控件（菜单展开用 `ExpandCollapse.Expand`，菜单项/单选项用 `Invoke`）。在空闲的新会话中操作，避免运行中会话锁定其当前模型。

| 步骤 | 原生控件实际状态 | 插件实际展示文本 | 结果 |
|---|---|---|---|
| 切换 DeepSeek 模型并选 Max | button: `选择模型，当前 DeepSeek-V4.1-Flash，推理等级 Max` | `DeepSeek 账号 · DeepSeek-V4.1-Flash · Max` | PASS |
| 推理菜单选 High | button: `…推理等级 High`；原生 help `DeepSeek-V4.1-Flash · High` | `DeepSeek 账号 · DeepSeek-V4.1-Flash · High` | PASS |
| 推理菜单选 Low | button: `…推理等级 Low` | `DeepSeek 账号 · DeepSeek-V4.1-Flash · Low` | PASS |
| 切到 MiniMax-M3（首次） | button: `选择模型，当前 MiniMax-M3，推理等级 Off` | `zto · MiniMax-M3 · Off` | PASS（非 DeepSeek） |
| MiniMax 推理选 Medium | button: `…当前 MiniMax-M3，推理等级 Medium` | `zto · MiniMax-M3 · Medium` | PASS |
| 切到 opencode-go 的 `DeepSeek V4.1 Flash 1017` | button: `当前 DeepSeek V4.1 Flash 1017，推理等级 Default` | `opencode-go · DeepSeek V4.1 Flash 1017` | PASS（日期与推理均降级） |

说明：

- `DeepSeek 账号` 是 Harness 返回的本地化 provider 名称，不是 README 示例中的 `DeepSeek`；插件没有硬编码供应商名。
- DeepSeek 的实际 provider id 为 `deepseek-account`，内部模型 id 为 `deepseek-v4.1-flash`；实际展示优先使用 `provider.name` 和 `model.name`。
- MiniMax 的 provider id/名称为 `zto`，实际模型是 `MiniMax-M3`，不是 DeepSeek。
- 实测时，原任务会话处于生成中，切换 effort 后 AX 树短暂出现 Max，约 1.8 秒后回到 Low，说明运行中的会话不接受更改当前选择；随后所有切换测试都在空闲新会话进行，标签每次都随正常选择更新。这是 Harness 自身行为，不是插件回退造成。
- 模型切换、推理级别切换、日期缺失、无推理元数据降级四个场景均已实机覆盖。

### 3.2 截图证据

界面示例见 [README](../README.md)。历史实测文本见 3.1。

### 3.3 原生控件保留情况

- 原生 button 仍带 `aria-haspopup="menu"`、`aria-expanded` 与原生 accessible name；本插件未替换按钮、未绑定新点击处理。
- 展开后原生菜单仍包含 `MenuItem "模型 DeepSeek-V4.1-Flash"`、`MenuItem "推理等级 Low"`、`MenuItem "智能体团队协作 开启"`；推理子菜单仍为 `RadioButton Low / High / Max`。
- 非 DeepSeek 的推理子菜单实际为 `Off / Low / Medium / High`。
- 菜单项 `placement` 继续走原生 `model.name`，没有被插件附加日期或级别；增强只发生在 trigger。
- 插件激活且状态就绪时，AX 树中插件 trigger 区域只有一条自定义模型文本（不是原生 effort 文本 + 自定义文本两条），说明局部 CSS 去重生效。
- 插件禁用/卸载后，自定义文本消失，原生标签（如 `DeepSeek V4.1 Flash 1017 · Default`）重新可见。

## 四、安装、启用、禁用与卸载实测

### 4.1 首次安装

```powershell
dsh plugin --profile desktop add link:D:/Workspace/Codebase/AI/DeepSeekHarness/dsh-model-info
```

结果：退出码 `0`；profile `dependencies.dsh-model-info` 为 `link:D:/Workspace/Codebase/AI/DeepSeekHarness/dsh-model-info`；`dsh.profile.bundles` 自动包含 `dsh-model-info`。重新加载/新会话后底栏出现增强标签。

说明：官方插件页初次打开时列表有缓存，需要点击“刷新”后 `dsh-model-info` 卡片才出现。

### 4.2 官方 UI 禁用

- 在“插件”页刷新后定位到 `Button "启用 dsh-model-info"`（Toggle）。
- 调用 `Toggle.Toggle` 后开关变灰；约 2 秒内 profile `dsh.profile.bundles` 中不再含 `dsh-model-info`，依赖项仍保留。
- 打开新会话，AX 树中无插件自定义模型文本，原生标签恢复。
- 再次打开开关，`bundles` 重新包含 `dsh-model-info`，新会话中自定义标签恢复。

### 4.3 官方 CLI 卸载

先关闭插件开关，再执行：

```powershell
dsh plugin --profile desktop remove dsh-model-info
```

实际输出节选：

```text
✓ Lockfile passes supply-chain policies
Lockfile is up to date, resolution step is skipped
Already up to date

dependencies:
- dsh-model-info link:D:/Workspace/Codebase/AI/DeepSeekHarness/dsh-model-info

Done in 401ms using pnpm v11.28.5
exit=0
dependency=
hasBundle=False
```

复核：卸载后新建会话，原生标签 `DeepSeek V4.1 Flash 1017 · Default` 正常显示，无插件自定义文本。

### 4.4 重新安装并启用

```powershell
dsh plugin --profile desktop add link:D:/Workspace/Codebase/AI/DeepSeekHarness/dsh-model-info
```

实际退出码 `0`，输出 `dependencies: + dsh-model-info link:...`，`hasBundle=True`。新建会话后自定义标签 `opencode-go · DeepSeek V4.1 Flash 1017` 自动恢复。

pnpm 对 `link:` 中的 peerDependencies 给出提示（`@deepseek-ai/cordis@~4.2.0` 不会从目标目录解析）。实测在当前 DSH 桌面端仍可正常加载与工作；若未来加载失败，改用 `file:` 协议或打包后安装。

最终状态：`dependency=link:D:/Workspace/Codebase/AI/DeepSeekHarness/dsh-model-info`、`hasBundle=True`，插件处于启用状态。

## 五、平台限制与未验证项（如实记录）

### 5.1 为什么实时标签没有日期

官方类型定义：

- `dsh-llm/src/types.ts:369-385` 的 `LlmModelInfo` 只有 `provider / id / name / description / inputModalities / badge`，没有日期字段。
- `dsh-api-settings-controller/src/types.ts:56-63` 的 `ModelCatalogModel` 只保留 `id / name / description / reasoning / badge`。
- `dsh-api-settings-controller/src/models.ts:41-47` 构造浏览器目录时只输出上述字段，没有透传 `metadata`、`created`、`released_at` 或 `snapshot_date`。

因此 DSH `0.3.0-rc.2` 当前任何实时模型都不可能在 slot props 中拿到日期元数据。插件严格遵循“只使用真实元数据，不得推断”，所以实时省略日期，而不是从模型名 `1017` 恢复日期。离线夹具证明解析器已就绪；但“实时四段式完整展示”目前应标为未验证/受平台限制，不能声称已在桌面端看到过带日期的标签。

### 5.2 其他未验证项

1. **消息发送**：模型切换与界面渲染已实测；实际发送消息未验证。自动输入时 CUA 报 `USER_ACTIVE`，未再重试或强制注入。原生发送按钮仍在原位置，由 Harness 管理，禁用插件后该按钮同样保留。
2. **OpenAI / Anthropic / Google 实机**：仅用离线夹具验证。真实供应商的目录显示名、推理级别 id/name 映射需要在已配置对应账号/API Key 的环境中复测。
3. **完整四段实时 UI**：仅离线验证，原因见 5.1。
4. **真实日期来源**：未找到 DSH `0.3.0-rc.2` 的官方浏览器端日期字段；若后续版本或第三方适配器扩展了字段，需要在实机确认字段归属（顶层或 `metadata` / `meta`）及格式。
5. **窄窗口、长供应商/模型名**：只验证了 2560×1504 窗口；CSS 使用 `max-width:100% + ellipsis + nowrap`，未做不同 DPI/窄宽度的像素级回归。
6. **macOS / Linux / 浏览器非 Electron 环境**：未验证。
7. **DevTools Console 错误**：未在 DevTools 中自动采集 console；只通过 UI/AX 树、安装/启用状态与单元测试验证行为。
8. **热更新速度**：桌面端修改后可通过刷新/重载生效；未测不同版本 HMR 的精确耗时。

## 六、复测清单

1. `npm test` 应 12/12 通过。
2. 打开“插件”刷新，确认 `dsh-model-info` 开关可切换、profile `bundles` 同步变化。
3. 新会话选 DeepSeek，依次切 Low/High/Max，标签始终为 `DeepSeek 账号 · DeepSeek-V4.1-Flash · <级别>`。
4. 切 MiniMax-M3，确认显示 `zto · MiniMax-M3 · Off/Medium/...`，无 DeepSeek 专属字段。
5. 切 `DeepSeek V4.1 Flash 1017`，确认只显示 `opencode-go · DeepSeek V4.1 Flash 1017`，不从 `1017` 取日期、不显示无元数据的 `Default`。
6. 关闭开关，确认新会话恢复原生标签；重新启用后恢复增强标签。
7. 需要验证日期时，在支持真实日期元数据的扩展目录夹具中检查 `snapshot_date / released_at / date`；不要把夹具结果写成实机已验证。
