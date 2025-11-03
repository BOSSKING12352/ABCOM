require('dotenv').config()
const express = require('express')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const http = require('http')
const { Server } = require('socket.io')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const { register, login, authMiddleware, requireRole } = require('./auth')
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

const app = express()
const server = http.createServer(app)
const io = new Server(server, { cors: { origin: '*' } })

app.use(cors({ origin: true, credentials: true }))
app.use(cookieParser())
app.use(express.json())

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true })
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
})
const upload = multer({ storage })

// Auth
app.post('/api/register', register)
app.post('/api/login', login)
app.post('/api/refresh', refreshToken)
app.post('/api/logout', logout)

// Student: view own details and marks
app.get('/api/student/me', authMiddleware, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.sub }, include: { marks: true } })
  if (!user) return res.status(404).json({ error: 'Not found' })
  // students can only view their own data
  if (req.user.role !== 'STUDENT' && req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' })
  res.json({ id: user.id, email: user.email, name: user.name, role: user.role, marks: user.marks })
})

// Lecturer upload notes/media
app.post('/api/lecturer/upload', authMiddleware, requireRole('LECTURER'), upload.single('file'), async (req, res) => {
  const file = await prisma.file.create({ data: { filename: req.file.originalname, mime: req.file.mimetype, path: req.file.filename, uploadedBy: req.user.sub } })
  res.json({ ok: true, file })
})

// Admin alerts
app.post('/api/admin/alert', authMiddleware, requireRole('ADMIN'), (req, res) => {
  const { message } = req.body
  io.emit('system-alert', { message, ts: Date.now() })
  res.json({ ok: true })
})

// Serve uploaded files
app.use('/uploads', express.static(UPLOAD_DIR))

// Simple Socket.IO signaling endpoints for WebRTC
io.on('connection', (socket) => {
  console.log('socket connected', socket.id)
  socket.on('join-lecture', (lectureId) => {
    socket.join(`lecture_${lectureId}`)
  })
  socket.on('signal', (payload) => {
    // forward signaling messages to room
    socket.to(`lecture_${payload.lectureId}`).emit('signal', payload)
  })
})

const PORT = process.env.PORT || 4000
server.listen(PORT, () => console.log(`Backend listening on ${PORT}`))
