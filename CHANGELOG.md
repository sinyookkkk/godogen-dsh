# Changelog

## 0.1.1

- Remove `private: true` from the root manifest so the plugin-market index generator can list
  the repository as a Git source. No npm publish is implied.
- Record the Windows check of the `asset-gen` Python requirements in `docs/DETAIL.md`.

## 0.1.0

- First bundle: `engine-guide` and `asset-gen` from htdt/godogen at commit `07eaa1d`, copied verbatim.
- `godogen-windows` skill, registered only on Windows.
- Each skill registration is prefixed with the skill's own absolute directory, because both guides
  reference sibling files (`godot.md`, `api.md`, `scripts/*.py`) by relative path.
- Bundle metadata: `locale/en.json`, `locale/zh.json`, `docs/DETAIL.md`, `icon.svg`.
