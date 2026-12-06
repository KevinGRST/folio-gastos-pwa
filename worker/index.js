self.addEventListener("message", (event) => {
    const request = event.data;
    if (
        !request ||
        request.type !== "BUDGET_THRESHOLD_NOTIFICATION" ||
        typeof request.title !== "string" ||
        typeof request.options !== "object"
    ) {
        return;
    }

    event.waitUntil(
        (async () => {
            try {
                await self.registration.showNotification(request.title, request.options);
                event.ports[0]?.postMessage({ ok: true });
            } catch (error) {
                console.error("No se pudo mostrar la notificación de presupuesto:", error);
                event.ports[0]?.postMessage({ ok: false });
            }
        })()
    );
});
