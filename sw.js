self.addEventListener('push', (event) => {
    let payload = {
        title: '알림',
        body: '새 알림이 도착했습니다.',
        url: '/',
        tag: 'general-push',
    };

    if (event.data) {
        try {
            const parsed = event.data.json();
            payload = { ...payload, ...parsed };
        } catch {
            payload.body = event.data.text();
        }
    }

    event.waitUntil(
        self.registration.showNotification(payload.title, {
            body: payload.body,
            tag: payload.tag,
            renotify: true,
            icon: '/favicon.ico',
            badge: '/favicon.ico',
            data: { url: payload.url || '/' },
        })
    );
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const rawUrl = event.notification.data?.url || '/';
    let targetUrl = new URL('/', self.location.origin).href;
    try {
        const parsed = new URL(rawUrl, self.location.origin);
        if (parsed.origin === self.location.origin) {
            targetUrl = parsed.href;
        }
    } catch {
        // 기본 루트로 fallback
    }

    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
            for (const client of list) {
                if (client.url.startsWith(self.location.origin) && 'focus' in client) {
                    if ('navigate' in client && client.url !== targetUrl) {
                        void client.navigate(targetUrl);
                    }
                    return client.focus();
                }
            }
            return self.clients.openWindow(targetUrl);
        })
    );
});