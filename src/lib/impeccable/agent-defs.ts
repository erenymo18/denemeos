import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { existsSync } from "node:fs";
import { delimiter } from "node:path";
import path from "node:path";
import { homedir } from "node:os";

const execFileP = promisify(execFile);

export interface AgentModelOption {
  id: string;
  label: string;
}

export interface AgentDef {
  id: string;
  name: string;
  bin: string;
  versionArgs: string[];
  listModels?: { args: string[]; timeoutMs?: number };
  fallbackModels: AgentModelOption[];
  buildArgs: (options: { model?: string }) => string[];
  promptViaStdin: boolean;
  env?: Record<string, string>;
}

const DEFAULT_MODEL: AgentModelOption = { id: "default", label: "Default" };

function parseLineSeparatedModels(stdout: string): AgentModelOption[] {
  const ids = String(stdout || "")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));
  const seen = new Set<string>();
  const out = [DEFAULT_MODEL];
  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({ id, label: id });
  }
  return out;
}

export const AGENT_DEFS: AgentDef[] = [
  {
    id: "opencode",
    name: "OpenCode",
    bin: "opencode",
    versionArgs: ["--version"],
    listModels: { args: ["models"], timeoutMs: 8000 },
    fallbackModels: [
      DEFAULT_MODEL,
      { id: "anthropic/claude-sonnet-4-5", label: "claude-sonnet-4-5" },
      { id: "openai/gpt-5", label: "gpt-5" },
      { id: "google/gemini-2.5-pro", label: "gemini-2.5-pro" },
    ],
    buildArgs: ({ model }) => {
      const args = [
        "run",
        "--format", "json",
        "--dangerously-skip-permissions",
      ];
      if (model && model !== "default") {
        args.push("--model", model);
      }
      args.push("-");
      return args;
    },
    promptViaStdin: true,
  },
  {
    id: "minimax",
    name: "MiniMax (claudex)",
    bin: "minimax",
    versionArgs: ["--version"],
    fallbackModels: [
      DEFAULT_MODEL,
      { id: "MiniMax-M2.7", label: "MiniMax-M2.7" },
    ],
    buildArgs: ({ model }) => {
      const args = [
        "-p",
        "--output-format", "stream-json",
        "--verbose",
      ];
      if (model && model !== "default") {
        args.push("--model", model);
      }
      return args;
    },
    promptViaStdin: false,
  },
];

function resolvePathDirs(): string[] {
  const seen = new Set<string>();
  return [
    ...(process.env.PATH || "").split(delimiter),
    path.join(homedir(), ".claudex", "bin"),
    path.join(homedir(), ".local", "bin"),
    path.join(homedir(), "AppData", "Roaming", "npm"),
  ].filter((dir) => {
    if (!dir || seen.has(dir)) return false;
    seen.add(dir);
    return true;
  });
}

export function resolveOnPath(bin: string): string | null {
  const exts = process.platform === "win32"
    ? (process.env.PATHEXT || ".EXE;.CMD;.BAT").split(";")
    : [""];
  for (const dir of resolvePathDirs()) {
    for (const ext of exts) {
      const full = path.join(dir, bin + ext);
      if (existsSync(full)) return full;
    }
  }
  return null;
}

export interface AgentInfo {
  id: string;
  name: string;
  bin: string;
  available: boolean;
  path?: string;
  version?: string | null;
  models: AgentModelOption[];
}

export async function detectAgents(): Promise<AgentInfo[]> {
  return Promise.all(AGENT_DEFS.map(async (def) => {
    const resolved = resolveOnPath(def.bin);
    if (!resolved) {
      return {
        id: def.id,
        name: def.name,
        bin: def.bin,
        available: false,
        models: def.fallbackModels,
      };
    }
    let version: string | null = null;
    try {
      const { stdout } = await execFileP(resolved, def.versionArgs, { timeout: 3000 });
      version = stdout.trim().split("\n")[0];
    } catch { /* binary exists but --version failed */ }

    let models = def.fallbackModels;
    if (def.listModels) {
      try {
        const { stdout } = await execFileP(resolved, def.listModels.args, {
          timeout: def.listModels.timeoutMs ?? 5000,
          maxBuffer: 8 * 1024 * 1024,
        });
        const parsed = parseLineSeparatedModels(stdout);
        if (parsed.length > 1) models = parsed;
      } catch { /* fallback */ }
    }

    return {
      id: def.id,
      name: def.name,
      bin: def.bin,
      available: true,
      path: resolved,
      version,
      models,
    };
  }));
}

export function getAgentDef(id: string): AgentDef | undefined {
  return AGENT_DEFS.find((d) => d.id === id);
}
