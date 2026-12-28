# Hobi · comprobaciones de integración

## Resultados del 28 de diciembre de 2026

- TypeScript y ESLint: sin errores.
- Node: 11 pruebas unitarias (racha, cambio de día, almacenamiento cifrado por fragmentos, restauración/rotación y borrado de sesión, escritura parcial, timeout y cancelación de red).
- Android: Metro generó el bundle Hermes. No se pudo arrancar el servidor de desarrollo en este entorno, por lo que no se probó el flujo visual en un emulador/dispositivo. Generar el bundle no sustituye esa prueba.
- Backend Python 3.13: 20 tests, lint, dependencias compatibles y arranque local; `pip-audit` sin vulnerabilidades conocidas.
- Supabase real: dos usuarios sintéticos autoconfirmados creados para las pruebas, sin envío de correos. Login correcto, contraseña incorrecta/contraseña corta rechazadas, perfil propio, lectura/escritura ajena denegada, foto privada subida y descargada por su dueño, URL pública/firma ajena/subida ajena denegadas, RPC de completado y tabla de asignaciones bloqueadas para clientes, cierre de sesión correcto.
- SQL real: completado probado con transacción revertida (reto incorrecto, foto inexistente, reserva activa, completado válido e idempotente, bloqueo de cambio y una fila de historial). Datos ficticios y fotos retirados; verificado que las tablas y el bucket quedaron vacíos.
- Auditor de seguridad de Supabase: solo aviso informativo por `daily_assignments` sin políticas RLS; la tabla es deliberadamente exclusiva de `service_role`. RLS está activo y se revocaron privilegios de clientes.

## Riesgos y validaciones pendientes

`npm audit --omit=dev` informó 8 avisos (6 moderados, 2 altos) en la cadena de dependencias original de Expo y SVG: Expo/Fingerprint/Minimatch y Lucide/React Native SVG/CSS Select/CSS What/DOM Utils. Las versiones afectadas son las mismas que en `main` antes de esta integración. No se ha forzado un descenso de Expo SDK ni una actualización mayor de librerías internas que pueda romper el binario. Las imágenes de usuarios están restringidas a JPEG, PNG y WebP; nunca se analiza SVG procedente de usuarios. Esto reduce la superficie, no elimina los avisos. Revisar las versiones compatibles actualizadas antes de publicar.

- Configurar SMTP para permitir envío de confirmaciones a usuarios externos; la entrega de correo no ha sido probada. La protección contra contraseñas filtradas requiere plan Pro.
- Publicar la rama de backend en Azure y añadir su URL HTTPS a Expo. No se ha probado la generación NVIDIA en una Web App real.
- Probar registro con confirmación y enlace PKCE en Android instalado, teclado, volver desde segundo plano, permisos de cámara y fluidez en gama baja. Probar dos cuentas y reiniciar la app.
- Definir eliminación de cuenta, retención y limpieza de fotos huérfanas, recuperación de contraseña y límites de tráfico/gasto antes de una publicación pública.

## Repetir

```sh
node --experimental-strip-types --test tests/*.test.mjs
npx @expo/agent-cli typecheck
npx @expo/agent-cli lint
npx @expo/agent-cli smoke --android
```

En el repositorio backend, ejecuta `python -m unittest discover -s tests` y `python -m ruff check hobi tests`. Nunca pongas claves secretas en una prueba o en el repositorio.
