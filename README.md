# FOLIO // 01 — Gestión de gastos PWA

Aplicación personal para registrar ingresos y gastos, controlar un presupuesto semanal o mensual y recibir avisos cuando el gasto llega al 80% del límite. Los movimientos y la configuración se guardan en `localStorage`; no se sincronizan con un servidor.

## Desarrollo

```bash
npm install
npm run dev
```

El Service Worker se desactiva en desarrollo. Para probar la PWA offline, usa el build de producción:

```bash
npm run build
npm run start
```

Abre `http://localhost:3000`, registra un movimiento mientras estás en línea y confirma que el Service Worker esté activo. Después, desconecta la red y recarga para comprobar que la app sigue funcionando y conserva los datos.

## Pruebas de instalación y alertas

- Usa HTTPS en producción; `localhost` es válido para pruebas locales de las APIs de PWA.
- Instala la aplicación desde el navegador y concede permiso para las notificaciones.
- Configura el límite semanal o mensual y registra gastos hasta alcanzar al menos el 80%.
- Verifica que los avisos internos desaparezcan automáticamente y que el Service Worker envíe la alerta nativa al superar el umbral.
