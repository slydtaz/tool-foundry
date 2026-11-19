# Tool Foundry — Repository Layout

This is the canonical repository organization for artifacts published in
Tool Foundry. Only create folders for components that actually exist.

```
tool-name/
├── README.md
├── LICENSE
├── CHANGELOG.md
├── package.json        # if package-managed
├── src/
├── skills/
├── agents/
├── mcp/
├── hooks/
├── mods/               # inside Claude plugin
├── plugins/
├── docs/
├── examples/
├── tests/
└── .github/workflows/
```

## Rules

- **Single artifact or multi-package workspace.** Separate each runtime.
- **Keep docs and tests close** to the code they describe.
- **Version each artifact independently** where required.
- **Do not create empty folders** for components that don't exist.
