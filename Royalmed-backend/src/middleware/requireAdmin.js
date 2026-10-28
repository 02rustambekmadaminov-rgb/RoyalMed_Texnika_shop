import { ApiError } from '../utils/ApiError.js'

export function requireAdmin(sessions) {
  return (request, response, next) => {
    const token = request.get('authorization')?.match(/^Bearer ([\da-f]{64})$/i)?.[1]
    const expiresAt = token ? sessions.get(token) : null
    if (!expiresAt || expiresAt <= Date.now()) {
      if (token) sessions.delete(token)
      return next(new ApiError(401, 'Admin panelga kirish talab qilinadi.'))
    }
    request.adminToken = token
    return next()
  }
}
