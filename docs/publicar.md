# Publicar una versión nueva

Cómo llega un cambio a los iPhone. La ficha y los datos de App Store Connect están en [`app-store.md`](app-store.md). Los pasos para un agente están en `.claude/skills/publicar/SKILL.md`.

## Dos caminos

| | Actualización por aire | Build nueva |
|---|---|---|
| Cuándo | Solo cambió TypeScript, textos, estilos o imágenes que usa el código | Cambió algo nativo: dependencias nativas, SDK de Expo, `app.json`, ícono, splash o permisos. También para un lanzamiento grande |
| Pasa por Apple | No | Sí |
| Comando | `eas update --channel production --environment production --message "…"` | `eas build` y `eas submit` |
| Llega a | Quienes tengan una build con el mismo `runtimeVersion` | Quienes actualicen desde el App Store |

El `runtimeVersion` sale de `expo.version` en `app.json` (`policy: appVersion`). Una actualización publicada con `1.0.0` solo llega a las builds `1.0.0`. **No cambiar la versión si el cambio va por aire.** Si cambió algo nativo hay que subirla siempre: una actualización con código que la build no tiene la rompe.

La actualización se descarga al abrir la app y se ve en la apertura siguiente. No usarla para cambiar el propósito de la app ni para esquivar la revisión de Apple.

## Build nueva

```bash
eas build --platform ios --profile production
eas submit --platform ios --profile production --latest
```

El número de build sube solo. Después, en App Store Connect: crear la versión, elegir la build, escribir «Qué hay de nuevo» y enviar a revisión.

## Orden con la base de datos

Primero la migración, después la app. Las migraciones tienen que ser compatibles con las versiones que la gente ya tiene instaladas: agregar, no romper. Una función vieja se borra recién cuando nadie use una build que la llame.

## Volver atrás

- Actualización por aire: `eas update:rollback`, o volver a publicar el commit anterior.
- Build: no se puede volver atrás en el App Store. Se corrige con una actualización por aire o con una build nueva.

## Variables

`EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY` están cargadas en el entorno `production` de EAS. Las dos son públicas. La `service_role` no va nunca.

## Prueba en un iPhone real

- [ ] Ingreso con código y con contraseña.
- [ ] Crear grupo, invitar a otra persona y aprobar su ingreso.
- [ ] Cargar, corregir y borrar un partido; ver ranking, duplas y cara a cara actualizados.
- [ ] Compartir el resultado en 4:5 y en Historia.
- [ ] VoiceOver, «Reducir movimiento», texto grande e iPhone chico.
- [ ] Cerrar sesión y eliminar una cuenta de prueba.
