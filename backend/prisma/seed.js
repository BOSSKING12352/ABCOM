const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcrypt')
const prisma = new PrismaClient()

async function main() {
  const password = await bcrypt.hash('password123', 10)
  const student = await prisma.user.upsert({
    where: { email: 'student@example.com' },
    update: {},
    create: { email: 'student@example.com', password, name: 'Sample Student', role: 'STUDENT' }
  })

  const lecturer = await prisma.user.upsert({
    where: { email: 'lecturer@example.com' },
    update: {},
    create: { email: 'lecturer@example.com', password, name: 'Sample Lecturer', role: 'LECTURER' }
  })

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: { email: 'admin@example.com', password, name: 'Site Admin', role: 'ADMIN' }
  })

  await prisma.mark.createMany({ data: [
    { studentId: student.id, subject: 'Math', score: 78 },
    { studentId: student.id, subject: 'English', score: 88 }
  ]})

  console.log('Seed finished')
}

main().catch(e => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
