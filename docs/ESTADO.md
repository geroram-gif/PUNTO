# Estado de PUNTO.

Foto del presente para arrancar cualquier chat. Se reemplaza, no se acumula. Actualizado: **25/12/2026**.

## Publicado y enviado

| | |
|---|---|
| App Store | Versión 1.0, build `1.0.0 (5)`, enviada el 24/12/2026. **Pendiente de revisión** al 25/12. Al aprobarse sale sola, gratis y solo en Argentina |
| Nombre público | «PUNTO. Pádel con amigos» (debajo del ícono dice «PUNTO.») |
| Código de esa build | `ebfb6a7` en `main` |
| TestFlight | Misma build |
| Backend | Supabase, proyecto `bezvdhotasglcvayibfg`, plan gratuito, con usuarios reales |
| Web pública | Política y soporte en GitHub Pages, rama `gh-pages` |

## Mientras Apple revisa

- No borrar la cuenta demo ni cambiarle la contraseña.
- No publicar actualizaciones en el canal `production` ni cancelar el envío.
- Se consulta en App Store Connect → Revisión de apps. Si rechazan, el motivo aparece ahí.

## Pendiente antes de sumar gente

- [ ] **Mail de ingreso:** confirmar en Supabase (Authentication → SMTP y Rate Limits) qué servicio manda los códigos y cuántos por hora permite. Si se llega al tope, nadie nuevo puede entrar.
- [ ] **Plan gratuito de Supabase:** pausa los proyectos con poca actividad durante 7 días, y con la base pausada la app no anda. Avisan por mail antes. Decidir entre vigilarlo o pasar a un plan pago, y revisar qué copias de seguridad hay.

## Detalles conocidos

- En la lista de partidos el nombre se corta («Fran y…») cuando aparece la etiqueta «Invitado».
- La edad de la ficha es 4+ y la política habla de 13+: conviene alinearlas.
- La migración `delete_my_account` figura en producción con la versión `20261221120358` y en el repo con `20261221000100`. Antes de usar `supabase db push`, corregir el historial o intentará aplicarla otra vez.
- Un invitado no se puede vincular con la cuenta que esa persona cree después.

## En curso

Nada.

## Lo que sigue

Pensar el futuro de la app: qué sumar después de la 1.0.
