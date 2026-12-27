# Estado de PUNTO.

Foto del presente para arrancar cualquier chat. Se reemplaza, no se acumula. Actualizado: **27/12/2026**.

## Publicado

| | |
|---|---|
| App Store | Versión 1.0, build `1.0.0 (5)`, **publicada el 26/12/2026** (gratis, solo en Argentina): `https://apps.apple.com/ar/app/id6845644078` |
| Nombre público | «PUNTO. Pádel con amigos» (debajo del ícono dice «PUNTO.») |
| Código de esa build | `ebfb6a7` en `main` |
| TestFlight | Misma build y misma base de producción (las cuentas previas siguen funcionando) |
| Backend | Supabase, proyecto `bezvdhotasglcvayibfg`, plan gratuito, con usuarios reales |
| Web pública | Política y soporte en GitHub Pages, rama `gh-pages` |

No borrar ni cambiarle la contraseña a la cuenta demo de revisión de Apple: hace falta para las revisiones de versiones nuevas.

## Pendiente antes de difundir masivamente

- [ ] **Mail de ingreso:** hoy sale por SMTP de Gmail personal con tope en **50 mails/hora** (alcanza para tandas de conocidos; no subir más mientras siga en Gmail). Migrar a un SMTP transaccional (ej. Resend o Brevo) para evitar spam y no usar una casilla personal.
- [ ] **Plan gratuito de Supabase:** pausa los proyectos con poca actividad durante 7 días, y con la base pausada la app no anda. Avisan por mail antes. Decidir entre vigilarlo o pasar a un plan pago, y revisar qué copias de seguridad hay.

## Detalles conocidos

- En la lista de partidos el nombre se corta («Fran y…») cuando aparece la etiqueta «Invitado».
- La edad de la ficha es 4+ y la política habla de 13+: conviene alinearlas.
- La migración `delete_my_account` figura en producción con la versión `20261221120358` y en el repo con `20261221000100`. Antes de usar `supabase db push`, corregir el historial o intentará aplicarla otra vez.
- Un invitado no se puede vincular con la cuenta que esa persona cree después.

## En curso

Nada.

## Lo que sigue

**Versión 1.1**, lista para arrancar (la 1.0 ya está publicada). Necesita una build nueva (notificaciones y foto de perfil) y cambios en la base:

- **Bloque A — diseño aprobado** (`design/propuestas/1.1-turno-fijo/`):
  1. Aviso a todo el grupo cuando se carga un partido, también a quienes no jugaron, con resultado y cambio de puesto si lo hubo.
  2. Turno fijo: día y horario, con o sin los 4 fijos. A los 10 min llega «¿Quién ganó? El que ganó, carga» y precarga el partido. Un solo recordatorio a la mañana siguiente; «Hoy no jugamos» lo apaga por esa vez. El primer partido cierra el turno; «Cargar otro» es opcional.
  3. Invitación que lleve a la App Store a quien no tiene la app (hoy `punto://` solo abre si ya está instalada).
- **Bloque B — alcance aprobado el 27/12, falta maqueta corta antes de programar:**
  4. **Perfil con identidad y ficha en el grupo:** foto de perfil opcional, lado de juego (Drive / Revés / Los dos) y 2–3 etiquetas elegibles de jerga argentina de pádel. En el grupo se puede abrir la ficha de cada jugador con su identidad y sus números **solo de ese grupo** (el perfil global y los demás grupos siguen siendo privados).
  5. **Compartir más:** póster del ranking del grupo y botón «Compartir» en el detalle de cualquier partido ya jugado.
  6. **«Revancha» en un toque:** repetir los mismos 4 jugadores del último partido o desde el detalle.
  7. **Prolijidad en la misma entrega:** arreglar nombre cortado con «Invitado» y alinear edad 4+ / 13+ en ficha y política (sumar mención a foto de perfil).

Cuatro viernes después de publicarla, medir si el partido se carga la misma noche y cuántos del grupo abren la app.

Para más adelante, sin decidir: ranking por temporada, Android, vincular invitados con su cuenta, mejoras grandes de UI.
