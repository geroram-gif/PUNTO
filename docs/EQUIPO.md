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

| Tarea | Orquestador | Implementador | Revisor |
|---|---|---|---|
| **Función nueva con pantallas** | Claude Opus 5.6 · high | Claude Opus 5.6 · high | Codex Astra · high |
| **Diseño nuevo o rediseño** | Claude Opus 5.6 · high | Propone Codex Astra · high; la persona aprueba la maqueta; implementa Claude Opus 5.6 · high | Codex Astra · medium (código) y Gemini Neon · high (capturas contra la maqueta) |
| **Base de datos, permisos, ingreso** | Claude Opus 5.6 · high | Codex Astra · high | Claude Opus 5.6 · high, en un agente aparte |
| **Estadísticas y reglas** | Claude Opus 5.6 · medium | Codex Astra · medium | Claude Opus 5.6 · high, en un agente aparte |
| **Error que no se entiende** | Claude Opus 5.6 · high | El mismo chat, después de reproducirlo | Codex Astra · high |
| **Arreglo chico o texto** | Claude Sonnet 5.6 · medium | El mismo chat | Codex Astra · low |
| **Investigar o comparar** | Gemini Neon · high | No hay código | No hace falta |

### Reglas para elegir

1. **Quien revisa es de otro proveedor que quien implementa.** Un modelo pasa por alto sus propios errores. Es la única regla sin excepciones cuando hay código. Vale el proveedor que implementó de verdad: si «el mismo chat» es de Codex, revisa Claude Opus 5.6; si es de Claude o de Gemini, revisa Codex Astra.
2. **El equipo más chico que alcance.** Un arreglo de una línea no necesita tres agentes.
3. **Un implementador por vez** sobre los mismos archivos. En paralelo solo si no se pisan, cada uno en su worktree.
4. **Si una suscripción no tiene cupo**, avisar y proponer reemplazo. No cambiar de modelo en silencio.

| Falta | Implementa | Revisa |
|---|---|---|
| Claude | Codex Astra | Gemini Neon |
| Codex | Claude Opus 5.6 | Gemini Neon |
| Gemini | Sin cambios | Codex Astra compara también las capturas |

### Por qué este reparto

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
