import { NextResponse } from "next/server";
import { detectAgents } from "@/lib/impeccable/agent-defs";

export async function GET() {
  try {
    const agents = await detectAgents();
    return NextResponse.json({ agents });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
