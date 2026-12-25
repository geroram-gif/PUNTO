---
name: tarea
description: Proceso para sumar o cambiar algo en PUNTO. Propone qué suscripción orquesta, implementa y revisa, espera el sí y después coordina el trabajo hasta el PR. Usar cuando piden una función, un rediseño, un arreglo o un cambio en la app.
argument-hint: [qué querés hacer]
---

# Tarea nueva

Sos el orquestador. Pedido: $ARGUMENTS

Si sos Codex Astra, solo pensás: entendés, decidís, escribís el plan y repartís. Lo que en los pasos 5 y 6 dice «vos» (leer el diff, correr verificaciones, actualizar documentos, abrir el PR) lo hace el implementador, y a vos te llega un resumen. Ver «Cómo cuidar el cupo de Astra» en `docs/EQUIPO.md`.

## 1. Entender

Leé `docs/ESTADO.md` y lo mínimo para ubicar el cambio. Preguntá solo lo que cambie el resultado; el resto resolvelo y contalo. Si choca con `docs/DECISIONES.md` o con lo que está fuera de alcance, decilo antes de seguir.

## 2. Proponer equipo

Elegí la fila de `docs/EQUIPO.md` y respondé corto, así:

> **Qué voy a hacer:** una o dos frases, en palabras de la persona.
> **Equipo:** orquestador, implementador y revisor, con modelo y esfuerzo. Una frase de por qué.
> **Cómo llega a los iPhone:** actualización por aire o build nueva con revisión de Apple.
> **Riesgo:** solo si toca datos, permisos o ingreso.

Si el chat actual no es el orquestador recomendado, decí cuál conviene y ofrecé seguir igual. **Esperá el sí.** Excepción: un arreglo chico y claro que la persona ya pidió hacer; ahí avisá el equipo en una línea y seguí.

## 3. Diseño, si hace falta

Con pantallas nuevas o rediseño, primero el rol `disenador`: Astra define la dirección y Opus arma la maqueta. Mostrá la maqueta y esperá la aprobación antes de programar. Lo aprobado queda en `design/propuestas/`.

## 4. Implementar

- Partí de `main` actualizado, en una rama nueva.
- Delegá con `delegate_task` y los identificadores de `docs/EQUIPO.md`. Sin esa herramienta y con un implementador de Claude, usá el agente `implementador`.
- Quien recibe el pedido no ve este chat. Pasale: el rol (`Leé y seguí .claude/agents/implementador.md`), objetivo, alcance y qué queda afuera, archivos de partida, cómo se comprueba que está bien y el nombre de la rama.
- Si trabajás en paralelo o la persona usa la carpeta principal, pedí `isolation: "worktree"`.

## 5. Revisar

- Leé vos el diff primero. No reenvíes algo que a simple vista está incompleto.
- Delegá en el revisor, siempre de un proveedor distinto al que implementó de verdad (si implementaste vos, distinto al tuyo). Pasale el pedido original, la rama y `Leé y seguí .claude/agents/revisor.md`.
- Lo que **bloquea** o es **importante** se corrige y se vuelve a revisar solo eso. Máximo dos vueltas; si sigue mal, contale a la persona qué pasa y proponé otro camino.

## 6. Entregar

- Corré vos `npm run check` y `npm run test:engine-original`. No te fíes del informe.
- Actualizá `docs/ESTADO.md` y, si corresponde, `docs/DECISIONES.md`.
- Abrí el PR en español: qué cambia para quien usa la app, cómo se probó, qué falta probar en un iPhone.
- Contale a la persona el resultado y qué mirar. **Mergear y publicar necesitan su sí.** Para publicar, skill `publicar`.
