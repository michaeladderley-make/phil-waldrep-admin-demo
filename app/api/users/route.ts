import { NextResponse } from "next/server"

export async function GET() {
  const users = [
    { id: 1, name: "John Doe", email: "john@example.com", role: "Admin" },
    { id: 2, name: "Jane Smith", email: "jane@example.com", role: "User" },
  ]
  
  return NextResponse.json(users)
}

export async function POST(request: Request) {
  const body = await request.json()
  // Logic to create user
  return NextResponse.json({ message: "User created", user: body }, { status: 201 })
}

