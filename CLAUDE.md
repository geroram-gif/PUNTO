# PUNTO.

App social de pádel amateur para iPhone (Argentina). Los grupos de amigos cargan sus partidos y la app arma estadísticas, rankings por grupo, duplas, cara a cara y un perfil global. Tagline: «Cada partido cuenta.»

## Al empezar un chat

1. Leé `docs/ESTADO.md` (corto): qué hay en producción, qué está en curso y qué falta.
2. Leé solo lo que tu tarea necesita, según esta tabla. No leas todo «por las dudas».
3. Si la persona pide algo nuevo, usá la skill `tarea`: propone equipo (orquestador, implementador, revisor) antes de tocar código.

| Si la tarea toca… | Leé |
|---|---|
| Dónde está cada cosa, comandos, modo demo | `README.md` |
| Pantallas, movimiento, copy | `design/rediseno/ESPEC.md` (solo la sección de esa pantalla) y `src/theme` |
| Estadísticas | `design/HANDOFF.md` (reglas) y `src/lib/stats` |
| Base de datos, permisos, ingreso | `docs/supabase.md` y `supabase/migrations` |
| Builds, actualizaciones, App Store | `docs/publicar.md` y `docs/app-store.md` |
| Por qué algo es como es | `docs/DECISIONES.md` |
| Quién hace qué | `docs/EQUIPO.md` |

Los agentes de este proyecto son los de `.claude/agents/`. Si otra regla nombra agentes que no están ahí (`planner`, `tdd-guide`, `code-reviewer`…), usá el rol equivalente de `docs/EQUIPO.md`.

## Al terminar

- En el mismo PR, actualizá `docs/ESTADO.md` si cambió lo que está en producción, en curso o pendiente. Es una foto del presente: se reemplaza, no se acumula. Que no pase de 80 líneas.
- Una decisión de producto o técnica que un chat nuevo podría deshacer sin querer va a `docs/DECISIONES.md`, en una o dos líneas y con fecha.

## Stack

React Native + Expo SDK 58 + TypeScript estricto + Expo Router + Reanimated + Supabase (auth por email, Postgres, RLS). iOS primero. No agregar otras librerías grandes sin justificarlo en el PR.

## Qué manda en diseño

1. `design/rediseno/ESPEC.md` y `design/rediseno/maqueta.html`: rediseño aprobado el 18/12/2026. Mandan en composición, pasos y movimiento. Los ejemplos usan nombres y cifras inventados.
2. La app publicada: si difiere de la especificación, vale lo que está en `main`.
3. `design/prototype/App.dc.html` y `design/HANDOFF.md`: siguen valiendo para reglas, permisos, estados y nombres de componentes (`data-component`), no para el aspecto.
4. `design/tokens.json` y `design/brand-board.png`: colores, tipografía e identidad. No hardcodear valores fuera de `src/theme`.

`docs/brief-maestro.md`, `docs/sprint-02.md` y `docs/PLAN.md` son historia del MVP: consultarlos solo si hace falta el origen de una regla. Si falta una decisión de diseño, preguntá en vez de inventarla.

## Reglas que no se negocian

- Las estadísticas se derivan siempre de los partidos. Nunca guardar ni mostrar cifras escritas a mano. El ganador se calcula desde los sets.
- Un partido pertenece a un solo grupo y cuenta una sola vez en el perfil global.
- Umbrales: ranking desde 5 partidos, dupla destacada desde 3, veredicto de cara a cara desde 5. Redondeo único: .5 sube.
- Una sola acción principal para cargar partidos: el botón coral «Partido» de la barra inferior.
- Copy en español rioplatense natural. Sin emojis en la UI.
- Accesibilidad: toques de 44 pt mínimo, contraste AA, `accessibilityLabel` en todo lo tocable, respetar «reducir movimiento». Nunca comunicar victoria o derrota solo con color.
- Fuera de alcance: reservas, pagos, chat, feeds públicos, rankings globales, torneos, Elo, IA, Android específico. Si se decide sumar algo de esta lista, primero se anota en `docs/DECISIONES.md`.

## Producción y secretos

- **El repo es público.** Nada de contraseñas, mails personales, teléfonos ni datos de usuarios reales en archivos, commits, PR o issues.
- La `service_role` key no va nunca en la app, en `EXPO_PUBLIC_*` ni en el repo.
- Hay gente usando la app. Necesitan un sí explícito de la persona en el chat: aplicar migraciones o modificar datos en el Supabase de producción, publicar una actualización o una build, y tocar App Store Connect.

## Convenciones

- Estructura: `app/` (rutas de Expo Router), `src/components/`, `src/features/<pantalla>/`, `src/lib/stats/` (motor puro + tests), `src/lib/supabase/`, `src/theme/`, `supabase/migrations/`.
- Lógica pura en `src/lib/stats` con tests en Jest. La UI no calcula estadísticas: consume view-models (`vm.ts`).
- Antes de cada PR: `npm run check` y `npm run test:engine-original` en verde.
- Commits chicos y en español. Trabajar en ramas y abrir PR; no pushear directo a `main`.
