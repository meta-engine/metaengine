#!/usr/bin/env node
// Reports whether this machine can run a pinned MetaEngine generator. Read-only: it never installs or downloads.
// Usage: node check-prerequisites.mjs angular|csharp   Exit 0 = ready, 1 = a prerequisite is missing, 2 = usage error.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const DOTNET_DOWNLOAD = "https://dotnet.microsoft.com/download/dotnet/8.0";

// Both pinned generators target net8.0 with the default roll-forward policy, so only an 8.x runtime satisfies them.
const targets = {
  angular: {
    package: "@metaengine/openapi-angular@1.5.0",
    needs: [{ tool: "node", minMajor: 18 }, { tool: "npm" }, { tool: "dotnet-sdk" }, { dotnetRuntimeMajor: 8 }],
  },
  csharp: {
    package: "MetaEngine.CSharp.OpenApi.HttpClient.Tool 1.1.0",
    needs: [{ tool: "dotnet-sdk" }, { dotnetRuntimeMajor: 8 }],
  },
};

const run = (command, args) => {
  const result = spawnSync(command, args, { encoding: "utf8" });
  return result.error || result.status !== 0 ? null : result.stdout.trim();
};

export function evaluate(target, probe = run, nodeVersion = process.versions.node) {
  const problems = [];
  for (const need of targets[target].needs) {
    if (need.tool === "node") {
      const major = Number(nodeVersion.split(".")[0]);
      if (major < need.minMajor) problems.push(`Node.js ${nodeVersion} is too old. Install Node.js ${need.minMajor} or later from https://nodejs.org/ and run this check again.`);
    } else if (need.tool === "npm") {
      if (!probe("npm", ["--version"])) problems.push("npm was not found on PATH. Install Node.js from https://nodejs.org/, which includes npm, and run this check again.");
    } else if (need.tool === "dotnet-sdk") {
      if (!probe("dotnet", ["--version"])) problems.push(`${targets[target].package} needs a usable .NET SDK. Check that dotnet --version succeeds in this repository. Install a compatible SDK from ${DOTNET_DOWNLOAD} if needed.`);
    } else if (need.dotnetRuntimeMajor) {
      const runtimes = probe("dotnet", ["--list-runtimes"]);
      const found = (runtimes ?? "").split("\n").filter(line => line.startsWith("Microsoft.NETCore.App "));
      if (!found.some(line => line.split(" ")[1].startsWith(`${need.dotnetRuntimeMajor}.`)))
        problems.push(`No .NET ${need.dotnetRuntimeMajor} runtime (Microsoft.NETCore.App ${need.dotnetRuntimeMajor}.x) was found. ${targets[target].package} runs only on the .NET ${need.dotnetRuntimeMajor} runtime; a newer runtime does not satisfy it. Found: ${found.map(line => line.split(" ")[1]).join(", ") || "no .NET runtime"}. Install the .NET ${need.dotnetRuntimeMajor} runtime from ${DOTNET_DOWNLOAD} and run this check again.`);
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const target = process.argv[2];
  if (!targets[target]) {
    console.error(`Usage: node check-prerequisites.mjs ${Object.keys(targets).join("|")}`);
    process.exit(2);
  }
  const problems = evaluate(target);
  if (problems.length) {
    for (const problem of problems) console.error(`Prerequisite missing: ${problem}`);
    process.exit(1);
  }
  console.log(`Ready: ${targets[target].package} prerequisites are present.`);
}
