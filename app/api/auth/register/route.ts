import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const body = await request.json()
  // Logic to register user
  return NextResponse.json({ message: "User registered successfully" }, { status: 201 })
}

