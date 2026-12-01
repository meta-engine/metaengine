---
name: metaengine-openapi-client
description: Generate or refresh an Angular or C# HttpClient client from an OpenAPI file with a pinned MetaEngine generator. Check prerequisites, verify the output with the repository's compiler, or set up hosted MetaEngine MCP.
license: MIT
metadata:
  generators: "@metaengine/openapi-angular 1.5.2, MetaEngine.CSharp.OpenApi.HttpClient.Tool 1.1.0"
---

# MetaEngine OpenAPI client

Generate a client from the OpenAPI contract the repository commits. Use the existing target, spec path and generated output directory. Keep handwritten code outside the generated tree.

## Generate locally

1. Check prerequisites from the consumer repository. For Angular, use Node.js 18 or later and run `node <skill-directory>/scripts/check-prerequisites.mjs angular`. For C#, check that `dotnet --version` succeeds and `dotnet --list-runtimes` lists Microsoft.NETCore.App 8.x. Report missing prerequisites before starting generation.
2. Use the pinned command in [Pinned local generators](references/targets.md). Installs download packages from npm or NuGet. Use a committed spec and local references when the input must stay on the machine.
3. Review the generated paths with `git status` and `git diff`, and build the project's callers. Update callers identified by the compiler. Regenerate any generated file that needs to change.

Run `--clean` only when the output directory holds generated files exclusively. The option removes files the generator did not write.

## Use the flagship CLI offline

For a repository using the pinned `@metaengine/cli@0.1.2` CLI, see [Offline generation and drift checks](references/offline-cli.md). Offline use requires the CLI and matching native runner to be in place before disconnecting.

## Use hosted MCP

Use [Hosted MetaEngine MCP](references/hosted-mcp.md) when the user chooses hosted generation or asks to configure an MCP client. The hosted API handles type graphs, recipes and the other schema and target combinations. It receives the requested inputs, including any specification or custom code, and supports up to 250 counted types per generation request.
