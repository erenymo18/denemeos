import { NextRequest, NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";

const execFileP = promisify(execFile);

const LIVE_WRAP = path.resolve(
  process.cwd(),
  "../../apps/impeccable/skill/scripts/live-wrap.mjs"
);

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { id, elementId, classes, tag, text, cwd } = body as {
    id: string;
    elementId?: string;
    classes?: string;
    tag?: string;
    text?: string;
    cwd?: string;
  };

  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  const args = ["--id", id, "--count", "3"];
  if (elementId) args.push("--element-id", elementId);
  if (classes) args.push("--classes", classes);
  if (tag) args.push("--tag", tag);
  if (text) args.push("--text", text);

  try {
    const { stdout } = await execFileP("node", [LIVE_WRAP, ...args], {
      cwd: cwd || process.cwd(),
      timeout: 10000,
    });
    const result = JSON.parse(stdout);
    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
