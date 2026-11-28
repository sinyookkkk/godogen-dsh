# Upstream

- Repository: https://github.com/htdt/godogen
- Commit: `07eaa1d11e82dc15bfdee1fcda994ec09cb6d965`
- Commit date: 2026-11-21T20:59:19+01:00
- Commit subject: asset-gen: Gemini calls use API v1beta
- License: MIT, © 2026 Alex Ermolov (see [UPSTREAM-LICENSE.md](UPSTREAM-LICENSE.md))

## Copied verbatim

```
skills/engine-guide/   SKILL.md setup.md godot.md godot-gdscript.md bevy.md babylon.md threejs.md html.md
skills/asset-gen/      SKILL.md api.md motion.md scripts/{asset_gen.py,find_loop_frame.py,grid_slice.py,loop_audio.py,requirements.txt}
```

The two skill directories are byte-identical to upstream. `index.js` adds nothing to their bodies
except a two-line preamble naming the skill's own absolute directory, because both guides refer to
sibling files by relative path.

Line endings are LF and stay LF: `.gitattributes` marks both trees `-text`, so neither `autocrlf`
on commit nor a Windows checkout rewrites a byte, and hashing the working tree matches the upstream
blobs on every platform. The first CI run failed exactly here — the Windows clone had checked the
trees out as CRLF, so the pin recorded CRLF bytes that a Linux checkout could not reproduce.

## Written here

- `skills/godogen-windows/SKILL.md` — PowerShell equivalents of the setup commands the upstream
  guides assume. Not upstream; it is registered only when `process.platform === 'win32'`.

## Syncing

```sh
git clone --depth 1 https://github.com/htdt/godogen _research/godogen
# replace skills/engine-guide and skills/asset-gen wholesale, keep the trees LF, then:
node scripts/check.mjs --update
git -C _research/godogen rev-parse HEAD   # update the commit line above
```

Never edit the two copied trees in place: a local change is lost on the next sync, and the pin
below will fail CI. Upstream accepts fixes in its own repository.

## SHA-256 of the copied files

`node scripts/check.mjs` recomputes these and fails when a byte moved; `--update` rewrites the block
between the markers.

<!-- hashes:begin -->
```
9a5f63041c3eb6d202f3c0577afc7495dfd2fe7518f71d8bd64caada2828c1ec  skills/asset-gen/SKILL.md
e58fade8c8b46f02fd78568f392464f5c1af195c0d17db30f25982ea099ee233  skills/asset-gen/api.md
5d1e1d51bc82f828b4eb6f2cdf0bd7de8b545f1605dd13043a5c0d3e080fcf95  skills/asset-gen/motion.md
108f2e3618ac35fddab262b680ed23c0a195bd6d140d33e16c00181bdcbeb987  skills/asset-gen/scripts/asset_gen.py
1a614b32977cd49eab3392b1765168bfb5ed0aa577a8a21c147a427fc383a4fb  skills/asset-gen/scripts/find_loop_frame.py
55afb459d2e3e069bc49fb63966c709179ab4359c0cef8332a7452d37aa9c6f9  skills/asset-gen/scripts/grid_slice.py
2ee0f03e40c5771d7c79eced420609d70008fc029ddd1f32eb3eb03d071acc94  skills/asset-gen/scripts/loop_audio.py
9e4e06284f2007ec891da3a351d067dd668c15fb4d3c0a7d919c747da17dfcaa  skills/asset-gen/scripts/requirements.txt
c49519b8ff1923cfd4a62f3f7a967f94421f577ec14b7dd0ed9adfe6fd48ba20  skills/engine-guide/SKILL.md
d2154022b0a2c9b982183f0a4c47ed23ba9709ea8364db92d613c5ea41d7acf2  skills/engine-guide/babylon.md
7cded5716702684b69932622e77efbdac141759c8394bd91fd02e319abef57ae  skills/engine-guide/bevy.md
3b2f8e26fde57abde6eca1feb3edeaead80caf222c3dd13ef15ba4c57f07da85  skills/engine-guide/godot-gdscript.md
1d3975055279ca265a53f9d206eeb1b9c2566a43c5f95702aabe21da52f9943e  skills/engine-guide/godot.md
28938fa1619b333067df8fd617f47a9c0d6bf43e6dfae9865b5dc5dc66ece069  skills/engine-guide/html.md
3993e01a65c2c56c7e64d02ff1c2f4382c304941df97cbab5bf9f5a11c79aeee  skills/engine-guide/setup.md
402ae86ce1c6b108ba6d7d281aac059f4da896dd7ac4dd019d79784ec1ad710d  skills/engine-guide/threejs.md
```
<!-- hashes:end -->
