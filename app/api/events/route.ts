import { NextResponse } from "next/server"

export async function GET() {
  const events = [
    { id: 1, name: "Annual Conference", date: "2023-12-15" },
    { id: 2, name: "Product Launch", date: "2023-11-20" },
  ]
  
  return NextResponse.json(events)
}

export async function POST(request: Request) {
  const body = await request.json()
  // Logic to create event
  return NextResponse.json({ message: "Event created", event: body }, { status: 201 })
}

