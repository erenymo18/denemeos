import { spawn, type ChildProcess } from "node:child_process";
import { getAgentDef, resolveOnPath } from "./agent-defs";

export interface SpawnAgentOptions {
  agentId: string;
  prompt: string;
  cwd?: string;
  model?: string;
  extraArgs?: string[];
}

export interface SpawnAgentResult {
  child: ChildProcess;
}

export function spawnAgent(options: SpawnAgentOptions): SpawnAgentResult {
  const def = getAgentDef(options.agentId);
  if (!def) throw new Error(`Unknown agent: ${options.agentId}`);

  const resolvedBin = resolveOnPath(def.bin);
  if (!resolvedBin) throw new Error(`Binary not found: ${def.bin}`);

  const args = def.buildArgs({ model: options.model });
  if (options.extraArgs) {
    if (def.promptViaStdin && args[args.length - 1] === "-") {
      args.splice(args.length - 1, 0, ...options.extraArgs);
    } else {
      args.push(...options.extraArgs);
    }
  }

  const env = { ...process.env, ...(def.env || {}) };

  const child = spawn(resolvedBin, args, {
    env,
    stdio: [def.promptViaStdin ? "pipe" : "ignore", "pipe", "pipe"],
    cwd: options.cwd || process.cwd(),
    shell: process.platform === "win32",
    windowsVerbatimArguments: process.platform === "win32",
  });

  if (def.promptViaStdin && child.stdin) {
    child.stdin.write(options.prompt, "utf8");
    child.stdin.end();
  }

  return { child };
}
