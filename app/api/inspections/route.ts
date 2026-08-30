import { NextResponse } from "next/server"
import prisma from "@/lib/db"

export async function POST(req: Request) {
  try {
    const data = await req.json()
    
    // Create the inspection along with nested fields and checklist items
    const inspection = await prisma.inspection.create({
      data: {
        product: data.product,
        category: data.category,
        manufacturer: data.manufacturer,
        date: data.date,
        image: data.image,
        result: data.result,
        issues: data.issues,
        checksPassed: data.checksPassed,
        checksTotal: data.checksTotal,
        confidence: data.confidence,
        fields: {
          create: data.fields.map((f: any) => ({
            key: f.key,
            label: f.label,
            value: f.value,
            confidence: f.confidence,
            status: f.status,
            box: JSON.stringify(f.box)
          }))
        },
        checklist: {
          create: data.checklist.map((c: any) => ({
            fieldKey: c.fieldKey,
            label: c.label,
            status: c.status,
            confidence: c.confidence,
            requirement: c.requirement,
            explanation: c.explanation,
            source: c.source
          }))
        }
      }
    })
    
    return NextResponse.json(inspection)
  } catch (error) {
    console.error("Failed to save inspection:", error)
    return NextResponse.json({ error: "Failed to save inspection" }, { status: 500 })
  }
}

export async function GET() {
  try {
    const inspections = await prisma.inspection.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        fields: true,
        checklist: true
      }
    })
    return NextResponse.json(inspections)
  } catch (error) {
    console.error("Failed to fetch inspections:", error)
    return NextResponse.json({ error: "Failed to fetch inspections" }, { status: 500 })
  }
}
