import { NextRequest, NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";

const execFileP = promisify(execFile);

const LIVE_ACCEPT = path.resolve(
  process.cwd(),
  "../../apps/impeccable/skill/scripts/live-accept.mjs"
);

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { id, variant, discard, cwd } = body as {
    id: string;
    variant?: number;
    discard?: boolean;
    cwd?: string;
  };

  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  const args = ["--id", id];
  if (discard) {
    args.push("--discard");
  } else if (variant) {
    args.push("--variant", String(variant));
  } else {
    return NextResponse.json({ error: "variant or discard required" }, { status: 400 });
  }

  try {
    const { stdout } = await execFileP("node", [LIVE_ACCEPT, ...args], {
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
