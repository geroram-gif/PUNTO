# Decisiones

Lo que ya se decidió y no hay que volver a discutir ni deshacer sin querer. Una o dos líneas por decisión. La más nueva, arriba.

## 2026

- **25/12 · Equipo.** Quien implementa y quien revisa son siempre de proveedores distintos. Ver `docs/EQUIPO.md`.
- **24/12 · Lanzamiento.** Nombre «PUNTO. Pádel con amigos» porque «PUNTO.» ya estaba tomado. Gratis, solo Argentina, salida automática al aprobarse.
- **24/12 · Web.** La política y el soporte se publican desde la rama `gh-pages`, generados con `scripts/build-legal-site.mjs`. El texto es el mismo que muestra la app.
- **21/12 · Baja de cuenta.** Es inmediata y desde la app (`delete_my_account`). Los partidos quedan en el historial de los demás a nombre de «Ex jugador».
- **21/12 · Ingreso.** Código por mail. «Entrar con contraseña» existe para el equipo de revisión de Apple; las cuentas comunes no tienen contraseña.
- **18/12 · Rediseño.** Aprobado y en producción. Reemplaza el aspecto del prototipo, no sus reglas. Está en `design/rediseno/`.
- **18/12 · Inicio y Perfil.** Inicio cuenta lo que pasó en la cancha, sin porcentajes ni rachas; los números personales viven en Perfil, que es privado.
- **Diciembre · Datos.** `players` es global y los grupos se arman con `group_members`. La app no escribe tablas: todo pasa por RPC con permisos validados en la base.
