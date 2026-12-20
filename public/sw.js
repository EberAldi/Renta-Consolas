self.addEventListener('push', (event) => {
  const data = event.data?.json() ?? {}
  const title = data.title ?? 'NXSUS Gaming'
  const options = {
    body:  data.body  ?? '',
    icon:  data.icon  ?? '/favicon.ico',
    badge: data.badge ?? '/favicon.ico',
    data:  data.url   ?? '/',
  }
  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(clients.openWindow(event.notification.data))
})
