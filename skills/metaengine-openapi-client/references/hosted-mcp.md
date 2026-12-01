# Hosted MetaEngine MCP

Read this when the user wants type-graph or recipe generation, another OpenAPI target, or asks to connect the MetaEngine MCP server to an assistant.

## What the hosted route does

The server `@metaengine/mcp-server` (registry name `eu.metaengine/mcp-server`) runs locally over stdio. Each generation tool sends the generation payload, including any specification or `customCode` the request contains, to the hosted MetaEngine API and writes the returned files locally. Nothing is generated locally. The hosted service needs no key or account. See the package's Privacy Policy and Terms for retention.

Tools: `generate_from_recipe`, `generate_code`, `load_spec_from_file`, `generate_openapi`, `generate_graphql`, `generate_protobuf`, `generate_sql`, `metaengine_initialize`.

- The hosted limit is 250 counted types per generation request.
- `skipExisting` defaults to `true`, so an existing generated file is left as it is and an out-of-date file can survive a contract change. Set it to `false` only when the user agrees to overwrite those files.
- `dryRun: true` still calls the hosted API.
- Ask before sending a user's real specification. The server never scans the project on its own; only content placed in a request is sent.

## Connect a client

The hosted setup pins `@metaengine/mcp-server@1.7.0` and requires Node.js 20 or later with npm. Check the Node.js version in the environment that launches the MCP client. Use the snippets after the pinned version is available from npm. On first start, `npx` downloads that exact version from the registry. The configuration files in [../assets/clients/](../assets/clients/) hold the exact entry for each client; merge the entry into an existing file rather than replacing it.

| Client | File to add | Where it goes |
| --- | --- | --- |
| Claude Code | command | `claude mcp add metaengine -- npx -y @metaengine/mcp-server@1.7.0` |
| VS Code (GitHub Copilot) | `vscode-copilot.mcp.json` | `~/.copilot/mcp-config.json` (or `$COPILOT_HOME/mcp-config.json`), or `.mcp.json` at the workspace root |
| Codex | `codex.config.toml` | `~/.codex/config.toml`, or `.codex/config.toml` in a trusted project; or `codex mcp add metaengine -- npx -y @metaengine/mcp-server@1.7.0` |
| Gemini CLI | `gemini.settings.json` | `~/.gemini/settings.json` or `.gemini/settings.json`; or `gemini mcp add metaengine npx -- -y @metaengine/mcp-server@1.7.0` |
| Windsurf | `windsurf.mcp_config.json` | The file that Cascade's **Open MCP config file** opens (`~/.config/devin/mcp_config.json` on macOS and Linux, `%AppData%/devin/mcp_config.json` on Windows) |

Notes:

- VS Code's older `.vscode/mcp.json` file and its `servers` key belong to the deprecated Local harness. New Copilot configuration uses `mcpServers` in the files above.
- Windsurf also reads `~/.codeium/windsurf/mcp_config.json` through the `chat.mcp.discovery.enabled` setting. Prefer the file that **Open MCP config file** opens.
- Gemini CLI starts MCP servers only in folders it trusts. On the first start `npx` downloads the package, which can outlast the client's connection check; if the client reports the server as disconnected, run `npx -y @metaengine/mcp-server@1.7.0` once in a terminal until it waits for input, stop it, and check again.
- Do not edit the user's real client configuration without being asked. Show the entry and the target path, and let the user add it.
