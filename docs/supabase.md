# Supabase

Backend de PUNTO: Postgres con RLS + RPC, y Auth por email. Todo el código vive en `supabase/`.

## Estado

| | |
|---|---|
| Proyecto en la nube | `bezvdhotasglcvayibfg`, plan gratuito, **en producción con usuarios reales** |
| Migraciones | Aplicadas todas las de `supabase/migrations`. `delete_my_account` figura en la nube con otra versión (ver [`ESTADO.md`](ESTADO.md)) |
| Tests | Mismas migraciones en un Postgres embebido (PGlite): `npm test` |
| Ingreso | Código por mail para todos; contraseña solo para la cuenta demo de Apple |

Antes de aplicar una migración en producción hace falta el sí de la persona dueña, y tiene que ser compatible con las versiones de la app ya instaladas.

## Configuración que vive en el panel

No está en el repo; si se arma otro proyecto hay que repetirla:

1. Auth → Providers → Email activo, «Confirm email» desactivado, OTP de **6** dígitos.
2. Auth → Email Templates: «Confirm signup» y «Magic Link» con el contenido de `supabase/templates/*.html`. **Tienen que incluir `{{ .Token }}`**: sin eso el mail llega con un link y no con el código que pide la app.
3. Auth → SMTP y Rate Limits: el servicio de mail por defecto de Supabase solo les escribe a integrantes del equipo y con un tope muy bajo. Para usuarios reales hace falta un SMTP propio.
4. `Project URL` y clave **anon / publishable** en `.env.local` y en EAS (`EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY`).

**Nunca** poner la `service_role` key en la app, en `EXPO_PUBLIC_*`, ni en el repositorio.

## Modelo

`players` es global (vinculado a un perfil, o invitado sin cuenta); los grupos se arman con `group_members`. Así la misma persona es la misma en todos sus grupos y cada partido cuenta una sola vez en su perfil global. Esto ajusta la propuesta de `docs/PLAN.md` (que ponía `players.group_id`), y coincide con el modelo de `design/HANDOFF.md`.

El ganador no se guarda: se deriva de los sets. Las estadísticas tampoco: la app lee los partidos (`public.app_snapshot`) y los calcula con el motor de `src/lib/stats`.

## Seguridad

- **Los clientes no escriben tablas.** `anon` y `authenticated` solo tienen `SELECT` (con RLS, limitado a los grupos propios) y `EXECUTE` sobre una lista corta de RPC. Un test falla si alguna función nueva de `public` queda abierta.
- Las escrituras son RPC `SECURITY DEFINER` (`search_path = ''`) que validan permisos y datos y escriben todo en una transacción: o queda el partido completo o no queda nada. Un trigger diferido revalida cada partido al cerrar la transacción.
- Corregir o borrar un partido: admin del grupo o quien lo cargó. Quien no es del grupo recibe el mismo error que si el partido no existiera.
- Validación del resultado en la base, idéntica a la del motor (test de paridad sobre ~12 000 combinaciones).
- Límites de abuso: 10 grupos creados por persona, 40 integrantes por grupo, 25 pedidos pendientes por grupo, 5 por persona, 7 días de espera tras un rechazo.
- Las invitaciones son códigos de 64 bits que un admin puede renovar. Un admin aprueba cada ingreso.
- Revisión de seguridad de las migraciones por un agente independiente: ver el historial del PR (se corrigieron autor nulo en permisos, herencia de admin al darse de baja, privilegios por defecto y límites de abuso).

## Baja de cuenta

Es inmediata: la app llama a `delete_my_account`, que reemplaza el nombre por «Ex jugador» (sus partidos quedan en el historial de los demás), pasa la administración de sus grupos a otro miembro con cuenta y borra la cuenta.

No borrar las dos funciones del flujo anterior, porque `delete_my_account` las usa por dentro: `request_account_deletion`, que también llaman las builds viejas, y `process_account_deletion`, que solo puede ejecutar `service_role`. Los pedidos hechos desde una build vieja hay que procesarlos a mano.

## Límites conocidos

- Sin throttling de intentos fallidos de invitación más allá del rate limit de la API.
- Los invitados no se pueden vincular a un usuario que se registre después (el texto del prototipo lo menciona; queda para después del MVP).
- Sin tiempo real: la app se actualiza al abrirla, al volver a primer plano y después de cada cambio propio.
- Sin recuperación de acceso si se pierde el mail (el ingreso es solo por código al mail).
