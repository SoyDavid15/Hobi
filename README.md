# Hobi

**Retos diarios cortos para salir del scroll infinito y volver a tus pasatiempos.**

Hobi es una app móvil en desarrollo que cada día te propone un reto breve —de 5 a 15 minutos— basado en los pasatiempos que elijas: fotografía, dibujo, cocina, deporte, música, lectura, jardinería o manualidades.

La idea es simple: menos tiempo mirando la pantalla de otros, más tiempo haciendo algo tuyo.

## Cómo funciona

1. Crea una cuenta con correo, contraseña, un nombre de usuario único y al menos tres pasatiempos distintos. Confirma tu correo y vuelve a iniciar sesión.
2. Activa el aviso del reto en Android o iOS. La app prepara cuatro semanas de avisos locales al abrirla y renueva la programación al cambiar de día, completar un reto o editar tus horarios. Si la hora de recordatorio es posterior a la del reto, se programa un segundo aviso. Al cerrar sesión se cancelan.
3. Hoy recupera el reto guardado en Supabase para la fecha local. Si todavía no existe, FastAPI lo genera con IA. Se renueva a medianoche y puedes cambiarlo una vez antes de completarlo. Tu racha se calcula con las fechas de los retos completados en Supabase.
4. En Amigos, envía solicitudes por nombre de usuario exacto. Invita hasta 15 amistades confirmadas a cada grupo. Una invitación pendiente no da acceso al álbum.
5. Elige las fotos que quieras compartir en cada grupo. Los participantes actuales y quienes acepten después podrán verlas. Retirar una foto o salir del grupo revoca el acceso futuro desde ese grupo. Esto no borra copias que alguien haya guardado.

6. En Perfil → Privacidad de evidencias, elige entre Privadas y Visibles para mis amigos. La segunda opción incluye todo el álbum y solo las amistades aceptadas. Las publicaciones de cada grupo se controlan por separado.
7. En Perfil → Eliminar cuenta, revisa el aviso, introduce la contraseña y confirma el borrado definitivo. Se eliminan las fotos de la cuenta, el historial y los grupos que creaste. Las fotos originales de los demás miembros se conservan.

## Fotos y retos

Desde **Retos → Empezar reto** puedes hacer una foto o elegirla de la galería sin dar permiso de cámara. Revisa la vista previa y pulsa **Completar reto**. La app usa una copia JPEG para el álbum y conserva el original de la galería. Las fotos se guardan sin revisión de contenido por IA.

En Android e iOS, los envíos pendientes se guardan por cuenta en el dispositivo y se reintentan con Hobi abierto o al volver a entrar. En web, mantén abierta la pestaña. La cara feliz aparece al confirmar el envío. Consultar una evidencia anterior no repite la celebración.

El día del reto corresponde a la hora local de la captura o de la selección en la galería. Para admitir reintentos de días anteriores fuera de la ventana de fechas del servidor antiguo, despliega también el cambio de `CompletionRequest` en el backend de Hobi. La fecha procede del dispositivo y se contrasta con el día del reto. El servidor sigue comprobando la cuenta, la asignación y la existencia del archivo.

## Configuración

- Prepara Supabase con las migraciones del [backend FastAPI](https://github.com/SoyDavid15/Hobi-backend-go) en orden. En el proyecto Hobi ya están aplicadas. Mantén el bucket privado y la confirmación de correo activada. Autoriza el retorno `hobi://cuenta` para la app instalada. En Expo Go, confirma el enlace y regresa al formulario para iniciar sesión.
- La función de Supabase `delete-hobi-account` usa la sesión verificada de Auth y vuelve a comprobar la contraseña antes de borrar las fotos mediante Storage y la cuenta mediante Auth. Para otro proyecto, despliega la función desde el repositorio del backend con verificación de JWT.
- En el directorio de la app, copia `.env.example` a `.env.local`. Configura `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y el origen HTTPS de FastAPI en `EXPO_PUBLIC_HOBI_API_URL`. Usa solo el dominio con https, sin ruta ni /health.
- Las variables EXPO_PUBLIC son visibles. Las claves secretas de Supabase y NVIDIA pertenecen al servidor. Consulta AZURE.md del backend. Los endpoints de retos requieren el token de la sesión de Supabase y no usan el antiguo proxy de Metro.
- Sin el origen de FastAPI funcionan el registro, las amistades y los grupos. No se pueden generar o completar retos. La sesión móvil se guarda en SecureStore. En web se mantiene en memoria y el servidor debe admitir el origen de la web. Los perfiles de prueba locales antiguos no se importan automáticamente.

## Ejecutar y verificar

```powershell
npm ci
npm start -- --go --lan --port 8083
```

Conecta el teléfono a la misma wifi privada del PC. Usa Expo Go para escanear el QR de Metro.

```powershell
npx @expo/agent-cli typecheck
npx @expo/agent-cli lint
node --experimental-strip-types --test (Get-ChildItem tests/*.test.mjs).FullName
```

Las pruebas SQL de aislamiento se encuentran en `tests/social_isolation.sql` del backend. Usan tres perfiles ficticios y revierten los cambios.

## Identidad visual

Identidad cálida y juguetona, limpia y sin parecer app infantil:

- Petróleo `#0E4A56` como color principal
- Crema cálido de fondo
- Coral y amarillo sol como acentos

---

Un proyecto de **VEKTOR**.
