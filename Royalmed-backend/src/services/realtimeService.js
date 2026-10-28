export function createRealtimeService() {
  const clients = new Set()

  function connect(request, response) {
    response.set({
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    })
    response.flushHeaders()
    clients.add(response)
    response.write('event: products\ndata: {}\n\n')
    response.on('close', () => clients.delete(response))
  }

  function publishProductUpdate() {
    for (const client of clients) {
      if (client.destroyed || client.writableEnded) {
        clients.delete(client)
        continue
      }
      client.write('event: products\ndata: {}\n\n')
    }
  }

  return { connect, publishProductUpdate }
}
