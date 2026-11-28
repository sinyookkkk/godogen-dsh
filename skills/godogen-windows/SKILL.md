---
name: godogen-windows
description: PowerShell equivalents for the setup commands that the godogen engine-guide and asset-gen skills assume (locating godogen_assets on PATH, installing Python packages, Blender, ffmpeg, Godot). Load this next to those skills when the shell is PowerShell on Windows.
---

# Godogen on Windows

`engine-guide` and `asset-gen` are written against a POSIX shell. Only the commands below differ;
everything else in those skills — choosing an engine, the project sketch, capture recipes, the
traps — applies unchanged. In this harness the shell tool is `pwsh`, so write these as PowerShell,
not as `bash -c`.

## Locating `godogen_assets`

The POSIX lookup is `dirname "$(dirname "$(readlink -f "$(command -v gen3d)")")"`. PowerShell:

```powershell
$cmd = Get-Command gen3d -ErrorAction SilentlyContinue
if ($cmd) { $env:GODOGEN_ASSETS = Split-Path (Split-Path $cmd.Source -Parent) -Parent } else { 'not installed' }
```

`not installed` means the local generators are unavailable: generate 3D and audio through the paid
APIs in `api.md`, or set the checkout up first.

## Python packages

```powershell
python -m pip install -U -r <skill-dir>\scripts\requirements.txt
```

When the system Python refuses (`externally-managed-environment`, or a broken launcher), build a
venv inside the project and use its interpreter for every script call:

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -U -r <skill-dir>\scripts\requirements.txt
.\.venv\Scripts\python <skill-dir>\scripts\asset_gen.py --help
```

`py -3` may point at a different interpreter than `python`; check `python --version` before
installing, and stay on the one that worked.

## Toolchain installs

```powershell
winget install --id Gyan.FFmpeg -e          # ffmpeg / ffprobe, for video muxing
winget install --id BlenderFoundation.Blender -e
winget install --id GodotEngine.GodotEngine -e
```

Godot's .NET build (needed for C#) is a separate package: install the .NET SDK with
`winget install --id Microsoft.DotNet.SDK.8 -e`, then the `mono` Godot build from godotengine.org.
`godot --version` prints `mono` in the string when it is the .NET build.

## Paths and processes

- Prefer absolute Windows paths in commands the user will re-run; quote them when they contain
  spaces.
- Background a long capture with a job (`Start-Process` or a tool-level background job) rather than
  blocking; read the log file afterwards.
- `python -m http.server` works the same; serve on `127.0.0.1` and drive the page over that origin.
