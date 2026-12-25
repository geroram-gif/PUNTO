---
name: publicar
description: Publica una versión de PUNTO. en los iPhone, por aire o con una build nueva para el App Store. Solo cuando la persona lo pide.
disable-model-invocation: true
---

# Publicar

Leé `docs/publicar.md` y `docs/ESTADO.md`. Esto llega a personas reales: cada paso marcado con **(sí)** necesita la confirmación de la persona en este chat.

1. **Frenos.** No publiques por aire si hay una versión esperando la revisión de Apple. No publiques si `main` no está en verde o si hay cambios sin commitear.
2. **Qué sale.** Listá los cambios desde lo último publicado, en palabras de quien usa la app.
3. **Camino.** Mirá si cambió algo nativo (`package.json`, `app.json`, `eas.json`, `assets/icon.png`, `assets/splash-icon.png`). Si cambió, build nueva y versión nueva. Ante la duda, build.
4. **Verificá antes de tocar producción:** `npm run check` y `npm run test:engine-original` sobre el commit exacto que vas a publicar, en `main`. Si hay migraciones sin aplicar, comprobá que las versiones ya instaladas sigan funcionando con ellas. Si algo falla, frená acá.
5. **Base antes que la app.** Mostrá las migraciones, contá qué cambian y si se pueden deshacer, y aplicalas **(sí)**. Confirmá que quedaron aplicadas.
6. **Publicá** con el comando de `docs/publicar.md` **(sí)**. Una build nueva se prueba en TestFlight con la lista de ese documento antes de enviarla a Apple **(sí)**.
7. **Después:** corré la skill `salud`, actualizá `docs/ESTADO.md` y decí cómo volver atrás si algo sale mal.
