const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()
const SECRET = process.env.JWT_SECRET || 'dev_secret'
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'dev_refresh_secret'

async function register(req, res) {
  const { email, password, name, role } = req.body
  if (!email || !password || !name) return res.status(400).json({ error: 'Missing fields' })
  const hashed = await bcrypt.hash(password, 10)
  try {
    const user = await prisma.user.create({ data: { email, password: hashed, name, role: role || 'STUDENT' } })
    res.json({ id: user.id, email: user.email })
  } catch (e) {
    res.status(400).json({ error: 'User exists or invalid' })
  }
}

async function login(req, res) {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Missing' })
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) return res.status(401).json({ error: 'Invalid' })
  const ok = await bcrypt.compare(password, user.password)
  if (!ok) return res.status(401).json({ error: 'Invalid' })
  const token = jwt.sign({ sub: user.id, role: user.role }, SECRET, { expiresIn: '15m' })
  const refresh = jwt.sign({ sub: user.id, role: user.role }, REFRESH_SECRET, { expiresIn: '7d' })
  // set httpOnly cookie for refresh token
  res.cookie('refreshToken', refresh, { httpOnly: true, sameSite: 'lax' })
  res.json({ token })
}

async function refreshToken(req, res) {
  const cookie = req.cookies && req.cookies.refreshToken
  if (!cookie) return res.status(401).json({ error: 'Missing refresh' })
  try {
    const payload = jwt.verify(cookie, REFRESH_SECRET)
    const token = jwt.sign({ sub: payload.sub, role: payload.role }, SECRET, { expiresIn: '15m' })
    res.json({ token })
  } catch (e) { return res.status(401).json({ error: 'Invalid refresh' }) }
}

function logout(req, res) {
  res.clearCookie('refreshToken')
  res.json({ ok: true })
}

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization
  if (!auth) return res.status(401).json({ error: 'Missing token' })
  const parts = auth.split(' ')
  if (parts.length !== 2) return res.status(401).json({ error: 'Bad token' })
  try {
    const payload = jwt.verify(parts[1], SECRET)
    req.user = payload
    next()
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' })
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' })
    if (req.user.role !== role && req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' })
    next()
  }
}

module.exports = { register, login, authMiddleware, requireRole }
