import { NextResponse } from "next/server"
import { fetchCurrentData } from "@/lib/mainflux"

// This would be a server-side API route to handle sensor data
export async function GET() {
  try {
    const data = await fetchCurrentData()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Error fetching sensor data:", error)
    return NextResponse.json({ error: "Failed to fetch sensor data" }, { status: 500 })
  }
}
