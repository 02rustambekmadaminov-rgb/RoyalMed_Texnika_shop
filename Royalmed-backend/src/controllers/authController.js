import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { ApiError } from '../utils/ApiError.js'

function hash(value) {
  return createHash('sha256').update(value).digest()
}

function equalSecret(actual, expected) {
  return timingSafeEqual(hash(actual), hash(expected))
}

export function createAuthController({ adminUsername, adminPassword, sessions, loginAttempts }) {
  function login(request, response, next) {
    try {
      if (!adminUsername || !adminPassword) {
        throw new ApiError(503, 'Admin login sozlanmagan. .env fayliga ADMIN_USERNAME va ADMIN_PASSWORD kiriting.')
      }
      const clientKey = request.ip
      const attempts = loginAttempts.get(clientKey) || { count: 0, resetAt: Date.now() + 15 * 60 * 1000 }
      if (attempts.resetAt <= Date.now()) {
        attempts.count = 0
        attempts.resetAt = Date.now() + 15 * 60 * 1000
      }
      if (attempts.count >= 10) throw new ApiError(429, 'Juda ko‘p urinish. 15 daqiqadan so‘ng qayta urinib ko‘ring.')

      const { username, password } = request.body || {}
      const valid = typeof username === 'string'
        && typeof password === 'string'
        && equalSecret(username, adminUsername)
        && equalSecret(password, adminPassword)
      if (!valid) {
        attempts.count += 1
        loginAttempts.set(clientKey, attempts)
        throw new ApiError(401, 'Login yoki parol noto‘g‘ri.')
      }

      loginAttempts.delete(clientKey)
      const token = randomBytes(32).toString('hex')
      sessions.set(token, Date.now() + 12 * 60 * 60 * 1000)
      return response.json({ token, expiresIn: 12 * 60 * 60 })
    } catch (error) {
      return next(error)
    }
  }

  function logout(request, response) {
    sessions.delete(request.adminToken)
    return response.status(204).end()
  }

  return { login, logout }
}
