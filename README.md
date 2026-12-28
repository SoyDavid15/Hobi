# Hobi

**Retos diarios cortos para salir del scroll infinito y volver a tus pasatiempos.**

Hobi es una app móvil en desarrollo que cada día te propone un reto breve —de 5 a 15 minutos— basado en los pasatiempos que elijas: fotografía, dibujo, cocina, deporte, música, lectura, jardinería o manualidades.

La idea es simple: menos tiempo mirando la pantalla de otros, más tiempo haciendo algo tuyo.

## Cómo funciona

1. **Elige tus pasatiempos** al crear tu cuenta.
2. **Recibe tu reto del día** a la hora que tú definas. Si no te convence, puedes cambiarlo una vez al día.
3. **Hazlo y sube la evidencia**: una foto tomada en el momento con la cámara de la app. Sin evidencia, el reto no cuenta como completado.
4. **Cuida tu racha**: cada reto completado suma. Tienes un perdón de racha a la semana, porque la vida pasa.

## Estado del proyecto

🚧 En desarrollo. La fase actual es de prueba y se centra solo en los retos diarios.

Pantallas diseñadas hasta ahora:

- Reto del día
- Elige tus pasatiempos
- Detalle del reto
- Tu evidencia
- Reto completado
- Tu progreso
- Tu perfil

Más adelante, si la fase de prueba funciona, vendrán amigos y grupos para compartir rachas y evidencias. El modo de interrupción del scroll también queda para una versión posterior.

## Stack

- [Expo](https://expo.dev) y React Native
- TypeScript
- Android (primera plataforma)

## Correr el proyecto

```bash
npm install
npx expo start
```

Desde ahí puedes abrir la app en un emulador de Android, un dispositivo físico con Expo Go o un *development build*.

## Identidad visual

Identidad cálida y juguetona, limpia y sin parecer app infantil:

- Petróleo `#0E4A56` como color principal
- Crema cálido de fondo
- Coral y amarillo sol como acentos

---

Un proyecto de **VEKTOR**.

## Hobi conectado a Supabase + Azure (Android)

1. Copia `.env.example` a `.env.local` (la URL del proyecto y la clave **publishable** son públicas). No agregues claves secretas, credenciales de PostgreSQL ni NVIDIA a este repositorio/Expo.
2. Configura `EXPO_PUBLIC_HOBI_API_URL` con el origen HTTPS de tu Web App de Azure después de publicar el backend desde la rama `azure-supabase`.
3. Supabase Auth admite correo y contraseña con confirmación obligatoria. Se ha configurado una contraseña mínima de 12 caracteres. La app usa PKCE y guarda la sesión en el almacenamiento cifrado de Android/iOS. El correo y la contraseña van directamente a Supabase mediante HTTPS; las contraseñas no se guardan en la app, el backend ni PostgreSQL de la aplicación.
4. El enlace de confirmación tiene permitido `hobi://cuenta`. Pruébalo con una compilación nativa instalada; Expo Go puede no registrar ese esquema. Si abriste el enlace en otro dispositivo, regresa a Hobi e inicia sesión manualmente.
5. Antes de abrir el registro a usuarios reales, configura el servidor SMTP de Supabase ([guía oficial](https://supabase.com/docs/guides/auth/auth-smtp)) y comprueba el envío de correos. El servicio de correo integrado de Supabase tiene restricciones de destinatarios y frecuencia. La protección contra contraseñas filtradas está disponible en planes de pago.
6. En modo cloud los retos, preferencias, evidencias y progreso se leen del servidor o Supabase. Las fotos se guardan en un bucket privado y se muestran mediante URLs firmadas de una hora. No migra automáticamente datos del perfil de demostración.
7. El modo de demostración local solo está disponible durante desarrollo cuando no se configuran credenciales públicas o se usa web; las compilaciones de producción sin configuración no simulan el acceso. La versión web de producción y CORS aún no están habilitados.

Prueba manual: registra y confirma dos cuentas distintas; inicia sesión, selecciona pasatiempos, genera/completa un reto y sal de la cuenta. La segunda cuenta no debe ver los datos ni las fotos de la primera. Usa el despliegue Azure para probar la generación y un cambio diario. Comprueba también recuperación ante red lenta, teclado, movimiento reducido y cambio de día.

Consulta [TESTING.md](TESTING.md) para resultados de pruebas y comprobaciones pendientes.
