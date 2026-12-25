# Equipo

Quién hace qué en PUNTO. y cómo elegir entre las tres suscripciones: **Claude**, **Codex** y **Gemini** (Antigravity). La persona dueña de la app decide; el equipo propone.

## Roles

| Rol | Se ocupa de | Ficha |
|---|---|---|
| Orquestador | Entender el pedido, proponer equipo, repartir, integrar y avisar. Es el chat donde se hace el pedido | Skill `tarea` |
| Diseñador | Dirección visual y de movimiento, maqueta y copy antes de programar | `.claude/agents/disenador.md` |
| Implementador | Código y tests en una rama | `.claude/agents/implementador.md` |
| Revisor | Buscar errores en el cambio. No escribe código | `.claude/agents/revisor.md` |
| Guardián | Que la app ande: base, ingreso, CI, publicación. Solo mira y avisa | `.claude/agents/guardian.md` |

Publicar no es un rol: es la skill `publicar`, con un sí de la persona en cada paso.

## Qué equipo para qué tarea

**Astra piensa, Opus implementa, Neon audita.**

| Tarea | Piensa y orquesta | Implementa | Audita |
|---|---|---|---|
| **Función nueva con pantallas** | Codex Astra · high | Claude Opus 5.6 · high | Gemini Neon · high |
| **Diseño nuevo o rediseño** | Codex Astra · high: define la dirección por escrito | Claude Opus 5.6 · high: arma la maqueta, la persona la aprueba, y después el código | Gemini Neon · high: maqueta, código y capturas |
| **Base de datos, permisos, ingreso** | Codex Astra · high | Claude Opus 5.6 · high | Gemini Neon · high |
| **Estadísticas y reglas** | Codex Astra · medium | Claude Opus 5.6 · medium | Gemini Neon · high |
| **Error que no se entiende** | Codex Astra · high, con el error ya reproducido por Opus | Claude Opus 5.6 · high | Gemini Neon · high |
| **Arreglo chico o texto** | No hace falta Astra | Claude Sonnet 5.6 · medium, en el mismo chat | Gemini Neon · medium |
| **Investigar o comparar** | No hace falta Astra | Gemini Neon · high, sin código | No hace falta |

### Cómo cuidar el cupo de Astra

Es el que más gasta, así que solo piensa.

- **Hace:** entender el pedido, decidir, escribir un plan corto y completo, y repartir.
- **No hace:** programar, armar maquetas, correr pruebas, recorrer el repo entero ni releer cambios completos.
- **Opus integra:** lee el diff, corre las verificaciones, corrige lo que marque Neon y abre el PR. A Astra le llega un resumen.
- **Vuelve a intervenir** solo si cambia el alcance o si la auditoría encuentra un problema de fondo.
- Si el pedido llega a un chat de Claude, Opus coordina y consulta a Astra una sola vez, con todo el contexto en el encargo.

### Reglas para elegir

1. **Quien revisa es de otro proveedor que quien implementa.** Un modelo pasa por alto sus propios errores. Es la única regla sin excepciones cuando hay código. Vale el proveedor que implementó de verdad: si por algún motivo implementó Gemini, audita Claude Opus 5.6.
2. **El equipo más chico que alcance.** Un arreglo de una línea no necesita tres agentes.
3. **Un implementador por vez** sobre los mismos archivos. En paralelo solo si no se pisan, cada uno en su worktree.
4. **Si una suscripción no tiene cupo**, avisar y proponer reemplazo. No cambiar de modelo en silencio.

| Falta | Piensa | Implementa | Audita |
|---|---|---|---|
| Codex | Claude Opus 5.6 | Claude Opus 5.6 | Gemini Neon |
| Claude | Codex Astra | Codex Astra | Gemini Neon |
| Gemini | Codex Astra | Claude Opus 5.6 | Codex Astra · medium |

### Por qué este reparto

- **Decisión de la persona (25/12/2026):** Astra es la suscripción que más gasta, así que se reserva para pensar.
- **En este proyecto:** el rediseño aprobado salió de Astra proponiendo y Opus implementando. Las propuestas de Astra sin un pedido ambicioso quedaron cortas: hay que pedirle dirección, no una auditoría.
- **Comparaciones públicas (diciembre de 2026):** en cambios de código listos para integrar, Opus 5.6 aparece primero (50,9 %), Astra cerca (48,4 %) y Neon después (44,4 %), según [Serenities AI](https://serenitiesai.com/articles/claude-opus-5-6-vs-gpt-6-3-astra-vs-gemini-4-neon). Son diferencias chicas y otras mediciones ordenan distinto: pesa más lo que se vea acá.

Revisar esta tabla cuando salga un modelo nuevo o cuando un reparto falle dos veces.

## Identificadores para T3 Code (`delegate_task`)

| Nombre | `providerInstanceId` | `model` | Opción de esfuerzo |
|---|---|---|---|
| Claude Opus 5.6 | `claudeAgent` | `claude-opus-5-6` | `effort` |
| Claude Sonnet 5.6 | `claudeAgent` | `claude-sonnet-5-6` | `effort` |
| Codex Astra | `codex` | `gpt-6.3-astra` | `reasoningEffort` |
| Gemini Neon | `antigravity` | `gemini-4-neon` | `thought_level` |

Si un identificador falla, consultar `orchestrator_capabilities` y corregir esta tabla en el mismo PR.
