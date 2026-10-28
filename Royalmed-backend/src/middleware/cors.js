export function cors(frontendOrigins) {
  return (request, response, next) => {
    const origin = request.get('origin')
    if (origin && frontendOrigins.includes(origin)) {
      response.set('Access-Control-Allow-Origin', origin)
      response.set('Vary', 'Origin')
      response.set('Access-Control-Allow-Headers', 'Authorization, Content-Type')
      response.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
    }
    if (request.method === 'OPTIONS') return response.sendStatus(204)
    return next()
  }
}
