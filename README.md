# Godogen

Two skills from [htdt/godogen](https://github.com/htdt/godogen), packaged for DeepSeek Harness:

| Skill | What it holds |
|---|---|
| `engine-guide` | Choosing between Godot 4 (C# or GDScript), Bevy, Babylon.js, three.js and HTML; each engine's project sketch, build commands, headless capture recipe, and the traps that fail silently |
| `asset-gen` | Images, transparent and animated sprites, textured GLB models, rigged humanoids, sound effects and voice lines — local and free where possible, paid APIs documented with prices |

A third skill, `godogen-windows`, loads only on Windows and carries the PowerShell equivalent of
the POSIX setup commands the two upstream guides assume.

## Install

```
dsh plugin add E:\workspace\dsh-plugins\godogen-dsh
```

Or from the web UI: **Plugins** → **Add plugin** → the bundle directory above.

## Use

The skills appear in the skill catalog of every session. Say what you want to build; the model
loads `engine-guide` when the task involves an engine, `asset-gen` when it needs generated art,
3D or audio. Both are also loadable by name (`/engine-guide`, `/asset-gen`).

## What it does not do

- It does not install anything on its own. Python packages, Blender, ffmpeg, Godot and the
  optional local generators are installed by the agent when a project needs them, following the
  skill's own `Setup` section.
- It never spends money without being asked. Paid generation needs a key in the environment and
  the skill tells the agent to confirm the first paid call with you.

## Upstream

Pinned at commit `07eaa1d` of `htdt/godogen` (MIT, © Alex Ermolov) — see [UPSTREAM.md](UPSTREAM.md).
The skill trees under `skills/engine-guide` and `skills/asset-gen` are copied verbatim; edits go
to the upstream repository, not here.
