# MetaEngine

Generate clients from local API contracts and check for drift in CI with the version-pinned MetaEngine CLI.

The [Angular Orders walkthrough](examples/in-your-repository/orders/angular/README.md) shows how to generate a client, detect a contract change and repair the caller. It includes GitHub Actions, Azure Pipelines and pre-commit examples.

Use the repository's installed CLI with the reusable Action at `meta-engine/metaengine/.github/actions/check@v0.1.1`.

The JavaScript CLI and runner cache use the MIT License. The native generation engine is proprietary and downloads separately. [MetaEngine software licenses](https://www.metaengine.eu/terms#software-licenses)

Report suspected vulnerabilities through the private channel in [SECURITY.md](SECURITY.md).

## MetaEngine plugin

The MetaEngine OpenAPI client skill generates Angular and C# HttpClient clients from a committed OpenAPI contract. It uses pinned npm and NuGet generators. The \`@metaengine/cli@0.1.1\` path downloads a native runner for the selected target and platform and checks its SHA-256 before use. Local generation reads the specification and its referenced files and writes to the configured generated output directory.

When you choose hosted generation, the pinned MCP server sends the requested specification, custom code and generation inputs to \`api.metaengine.eu\`. For setup and the tool list, see [Hosted MetaEngine MCP](skills/metaengine-openapi-client/references/hosted-mcp.md).

The [MIT license](LICENSE) covers the plugin and skill source.
