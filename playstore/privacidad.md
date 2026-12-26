# Six Seven — Privacidad y Seguridad de los datos

## Hecho verificado en el código (rama `mejora/enero-mvp`)

El juego oficial (`index.html`) es **100 % local**: sin cuentas, sin
login, sin analítica, sin publicidad, sin compras y sin servidores
propios. El andamiaje de Firebase que traía AI Studio era código muerto
y se eliminó en la PR #1. Las puntuaciones y ajustes viven solo en la
sesión del dispositivo.

## Respuestas para «Seguridad de los datos» en Play Console

- ¿La app recoge o comparte datos del usuario? **No.**
- Datos recogidos: **ninguno** (ni ubicación, ni personales, ni de
  actividad, ni identificadores).
- Datos compartidos con terceros: **ninguno**.
- Cifrado en tránsito: no aplica (la app no transmite datos del
  usuario).
- Eliminación de datos: no aplica (no hay cuentas ni datos guardados
  en servidores).
- Permisos de Android: ninguno sensible; solo el acceso a red que
  Capacitor incluye por defecto.

## Aviso honesto (resolver antes de producción, no bloquea la cerrada)

`index.html` carga dos recursos de CDN al abrir: las fuentes de Google
Fonts y la librería de confetti de jsDelivr. Como cualquier petición
web, esos servidores reciben la IP del dispositivo. No es recogida de
datos *por la app* ni afecta a las respuestas de arriba, pero la
solución limpia para producción es servir fuentes y confetti dentro
del propio paquete (autoalojados) y jugar sin red. Queda anotado como
tarea previa al lanzamiento público.

## Texto de la política de privacidad (listo para publicar como página)

---

**POLÍTICA DE PRIVACIDAD — SIX SEVEN**
Última actualización: [FECHA DE PUBLICACIÓN]

Six Seven es un juego desarrollado por Diego de la Calle Berzal.

1. **Datos que recogemos: NINGUNO.** La app no recoge, almacena ni
   transmite datos personales ni de uso. No usa cuentas, ni analítica,
   ni publicidad, ni servicios de terceros para tratar tus datos.
2. **Datos en el dispositivo:** las partidas y ajustes existen solo
   durante la sesión en tu dispositivo; no se envían a ningún servidor.
3. **Menores:** la app es apta para todos los públicos y no recoge
   datos de ningún usuario, incluidos los menores.
4. **Cambios:** si una versión futura cambiara esta política, esta
   página se actualizaría antes de su publicación.
5. **Contacto:** [EMAIL DE SOPORTE — PENDIENTE DE CONFIRMAR POR DIEGO]

---

Publicarla en una URL estable (GitHub Pages del repo o página propia)
y pegar esa URL en Play Console y en la ficha.
