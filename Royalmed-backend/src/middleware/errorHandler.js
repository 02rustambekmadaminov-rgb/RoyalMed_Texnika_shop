import { ApiError } from '../utils/ApiError.js'

export function notFound(request, response, next) {
  return next(new ApiError(404, 'API manzili topilmadi.'))
}

export function errorHandler(error, request, response, next) {
  if (response.headersSent) return next(error)
  if (error instanceof SyntaxError && 'body' in error) {
    return response.status(400).json({ error: 'JSON so‘rov tanasi noto‘g‘ri.' })
  }
  const status = error instanceof ApiError ? error.status : 500
  if (status >= 500) console.error('API xatosi:', error)
  return response.status(status).json({
    error: status === 500 ? 'Serverda kutilmagan xatolik yuz berdi.' : error.message,
  })
}
