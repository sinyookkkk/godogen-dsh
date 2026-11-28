# Godogen

把 [htdt/godogen](https://github.com/htdt/godogen) 的两个 skill 打包成 DeepSeek Harness 的 bundle。
它不装引擎、不装依赖、不替你花钱——只把"选引擎、建工程、无头截图录视频"和"生成图像/3D/音频"
这两组无法靠模型自己快速推出来的经验，变成模型可加载的技能。

## 包含什么

| Skill | 内容 |
|---|---|
| `engine-guide` | Godot 4（C# / GDScript）、Bevy、Babylon.js、three.js、HTML 的选型依据；每种引擎的工程骨架、构建命令、无头截图/录视频配方，以及"能编译但运行时静默失败"的陷阱 |
| `asset-gen` | 图像、透明精灵与逐帧 GIF 精灵、带纹理的 GLB、带动作的人形骨骼、音效与配音；本地免费路线（`godogen_assets`）与付费 API 路线（含价格） |
| `godogen-windows` | 仅 Windows 加载：把上面两个 skill 里假设的 POSIX 命令换成 PowerShell 等价写法 |

## 前置条件

bundle 本身零依赖。真正干活时的环境由 agent 按 skill 里的 `Setup` 章节现场安装：

- **Python 3 + pip 包**：`pip install -U -r skills/asset-gen/scripts/requirements.txt`（openai、xai-sdk、google-genai、requests、numpy、pillow）。装之前 `asset_gen.py` 连 `--help` 都跑不起来——它在模块顶层 `import xai_sdk`，缺包时直接 `ModuleNotFoundError`。这是上游行为，不是插件坏了；先按上面那条命令装依赖。已在 Windows / Python 3.12 上用干净 venv 验证：6 个包全部有 `cp312-win_amd64` 轮子（含 `xai-sdk` 1.21、`grpcio`、`aiohttp`），装完 `asset_gen.py --help` 正常列出 `image / batch / video / speech / voice / music` 六个子命令。
- **ffmpeg**：录视频与合成音轨时需要。
- **Blender**：只有在需要精确建模时才装。
- **`godogen_assets`**：本地免费生成 3D/音频，需要 NVIDIA GPU、约 130 GB 磁盘和 Hugging Face token；不装就走付费 API。
- **API keys**（全部可选，按需）：`OPENAI_API_KEY`、`XAI_API_KEY`、`GEMINI_API_KEY`/`GOOGLE_API_KEY`、`TRIPO_API_KEY`。放在环境变量里；缺哪个由 agent 告诉你，不会用别的方式绕过。

## 用法

技能会出现在每个会话的技能目录里，按任务自动加载；也可以直接点名：

- `/engine-guide` —— "做一个俯视角射击游戏，用 Godot"，或"做个预告片"。
- `/asset-gen` —— "生成一套 64 像素的角色精灵，预算 5 美元"。
- `/godogen-windows` —— Windows 上 setup 命令跑不通时加载。

预算控制：说"免费"、"只用本地"或给一个金额，生成路线会跟着走。没说预算时，agent 会在第一次付费调用前给出整套估算并征求同意。

## 限制

- **素材清单只写在项目 README 里**，插件不追踪生成资产；换会话后由项目文件承载。
- **本地 GPU 路线不自动安装**：需要你确认（磁盘、GPU、Hugging Face token）。
- **不保证 Windows 上第一遍就通**：`asset-gen` 的脚本是跨平台的 Python，但 Blender / godogen_assets 的安装路径在 Windows 上常需你手动干预；`godogen-windows` 只覆盖最常卡住的几条命令。
- **上游内容不作为本仓库的编辑目标**：`skills/engine-guide`、`skills/asset-gen` 与上游逐字节一致（见 UPSTREAM.md），改它们请去上游提 PR，然后在这里同步。
