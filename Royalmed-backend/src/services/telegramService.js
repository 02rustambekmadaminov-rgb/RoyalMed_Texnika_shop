export function createTelegramService(token) {
  async function request(method, payload) {
    const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    })
    const result = await response.json()
    if (!response.ok || !result.ok) throw new Error(result.description || `Telegram API HTTP ${response.status}`)
    return result
  }

  async function sendOrderNotification(chatId, order) {
    const itemLines = order.items.map((item) =>
      `• ${item.name} — ${item.quantity} dona × ${new Intl.NumberFormat('uz-UZ').format(item.price)} so‘m`,
    )
    const message = [
      '🛍 Yangi Royal Med buyurtmasi',
      `Buyurtma: ${order.id}`,
      `Mijoz: ${order.customer.name}`,
      `Telefon: ${order.customer.phone}`,
      `Manzil: ${order.customer.address || 'Ko‘rsatilmagan'}`,
      ...itemLines,
      `Jami: ${new Intl.NumberFormat('uz-UZ').format(order.total)} so‘m`,
      order.customer.comment ? `Izoh: ${order.customer.comment}` : '',
    ].filter(Boolean).join('\n')
    return request('sendMessage', { chat_id: chatId, text: message })
  }

  async function broadcast(chatId, text, imageUrl) {
    return request(imageUrl ? 'sendPhoto' : 'sendMessage', imageUrl
      ? { chat_id: chatId, photo: imageUrl, caption: text }
      : { chat_id: chatId, text })
  }

  return { sendOrderNotification, broadcast }
}
