# Decisiones

Lo que ya se decidió y no hay que volver a discutir ni deshacer sin querer. Una o dos líneas por decisión. La más nueva, arriba.

## 2026

- **27/12 · Identidad en la 1.1.** Se suman foto de perfil opcional, lado de juego, 2–3 etiquetas elegibles de jerga argentina de pádel (lista curada, sin texto libre), ficha visible dentro del grupo, compartir ranking y partidos viejos, y «Revancha» en un toque. La ficha en el grupo muestra solo los números de ese grupo: el perfil global y los otros grupos siguen siendo privados.
- **25/12 · Diseño de la 1.1.** Aprobado: manda `design/propuestas/1.1-turno-fijo/`. La pantalla Resultado conserva los mensajes de la 1.0 y suma solo «Subiste al puesto N».
- **25/12 · Turno fijo.** Lo configuran solo los admins. «Hoy no jugamos» lo puede tocar cualquiera que recibió el aviso, y también los admins; se puede deshacer. Segundo aviso a las 9. Los avisos nombran a quien sube en el ranking, nunca a quien baja.
- **25/12 · Criterio de producto.** Lo más difícil es que den ganas de anotar los partidos: toda idea nueva se evalúa primero por eso. La app nació para zanjar quién gana más en el grupo.
- **25/12 · Alcance de la 1.1.** Avisos al grupo, turno fijo con recordatorio para cargar e invitación que lleve a la App Store. El turno fijo solo sirve para recordar y precargar: no confirma asistencia ni busca reemplazos. Organizar la próxima fecha queda descartado, los grupos ya lo resuelven por su cuenta.
- **25/12 · Equipo.** Astra piensa y orquesta, Opus implementa y Neon audita. Astra se reserva para pensar porque es la que más gasta. Quien implementa y quien revisa son siempre de proveedores distintos. Ver `docs/EQUIPO.md`.
- **24/12 · Lanzamiento.** Nombre «PUNTO. Pádel con amigos» porque «PUNTO.» ya estaba tomado. Gratis, solo Argentina, salida automática al aprobarse.
- **24/12 · Web.** La política y el soporte se publican desde la rama `gh-pages`, generados con `scripts/build-legal-site.mjs`. El texto es el mismo que muestra la app.
- **21/12 · Baja de cuenta.** Es inmediata y desde la app (`delete_my_account`). Los partidos quedan en el historial de los demás a nombre de «Ex jugador».
- **21/12 · Ingreso.** Código por mail. «Entrar con contraseña» existe para el equipo de revisión de Apple; las cuentas comunes no tienen contraseña.
- **18/12 · Rediseño.** Aprobado y en producción. Reemplaza el aspecto del prototipo, no sus reglas. Está en `design/rediseno/`.
- **18/12 · Inicio y Perfil.** Inicio cuenta lo que pasó en la cancha, sin porcentajes ni rachas; los números personales viven en Perfil, que es privado.
- **Diciembre · Datos.** `players` es global y los grupos se arman con `group_members`. La app no escribe tablas: todo pasa por RPC con permisos validados en la base.
