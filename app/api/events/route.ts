import { NextResponse } from "next/server"
import { googleCalendarSrv } from "@/lib/google-calendar-server"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const start = searchParams.get("start")
  const end = searchParams.get("end")
  if (!start || !end) return NextResponse.json({ error: "missing start/end" }, { status: 400 })

  const events = await googleCalendarSrv.getEvents(new Date(start), new Date(end))
  return NextResponse.json({ events })
}
