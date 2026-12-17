# dsh-model-info

![DeepSeek Max 模型标签与团队协作图标](./deepseek-max.png)

DeepSeek Harness 模型标签与推理等级插件，版本 `0.0.2`。

- 输入框显示供应商、原生徽标、模型名、可用日期和推理等级，末尾显示团队协作状态图标。
- DeepSeek 模型显示 `low / high / max`。其他模型优先显示目录声明的等级，未声明时显示 `low / medium / high / xhigh / max / ultra`。关闭等级隐藏。
- 切换模型时以当前模型的实际等级为起点，按上述顺序向下选择最近的可用档。没有更低档时选择最低可用档。切回模型时继续使用当前等级。
- 插件不保存额外的会话偏好。等级选择提交给 Harness，界面跟随其当前状态。

## 安装

从 [GitHub 仓库](https://github.com/simba1949/dsh-model-info) 安装。使用命令前先退出 Desktop，完成后重新打开。

```powershell
dsh plugin --profile desktop add git+https://github.com/simba1949/dsh-model-info.git
```

在「插件」页确认 `dsh-model-info` 已启用。卸载命令如下。

```powershell
dsh plugin --profile desktop remove dsh-model-info
```

## 实现边界

- 标签通过 `conversation.input.model.label` 增强。推理菜单通过 `conversation.input.model.options` 和 `conversation.input.model.pane` 提供。
- 模型信息与推理状态来自会话目录。原生徽标取自 `model.badge`，日期只读取真实日期元数据。
- 团队状态来自 `agentTeam.enabled` 投影。亮蓝表示开启，暗灰表示关闭。
- 插件包装会话目录的 `select` 方法，并在禁用时恢复。原生菜单结构或目录接口变化后需要复核兼容性。

## 测试

```powershell
npm run check
npm test
```

测试文件保留在 `test/`。[测试报告](./test/TEST_REPORT.md)记录历史结果和限制。上方图片为界面示例。
