import { PrismaClient } from "@prisma/client"
import { inspections } from "../lib/mock-data"

const prisma = new PrismaClient()

async function main() {
  console.log("Start seeding...")
  
  for (const inspection of inspections) {
    const existing = await prisma.inspection.findUnique({
      where: { id: inspection.id }
    })
    
    if (existing) continue
    
    await prisma.inspection.create({
      data: {
        id: inspection.id, // Using existing ID to match frontend for now
        product: inspection.product,
        category: inspection.category,
        manufacturer: inspection.manufacturer,
        date: inspection.date,
        image: inspection.image,
        result: inspection.result,
        issues: inspection.issues,
        checksPassed: inspection.checksPassed,
        checksTotal: inspection.checksTotal,
        confidence: inspection.confidence || 90,
        fields: {
          create: inspection.fields.map(f => ({
            key: f.key,
            label: f.label,
            value: f.value,
            confidence: f.confidence,
            status: f.status,
            box: JSON.stringify(f.box)
          }))
        },
        checklist: {
          create: inspection.checklist.map(c => ({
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
  }
  
  console.log("Seeding finished.")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
