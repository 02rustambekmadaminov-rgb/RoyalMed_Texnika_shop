export function createEventsController(realtime) {
  return {
    connect(request, response) {
      realtime.connect(request, response)
    },
  }
}
