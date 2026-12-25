# Publicar PUNTO. en el App Store

Lo que está cargado en App Store Connect y sirve de base para las próximas versiones. La 1.0 se envió el 24/12/2026; el estado actual está en [`ESTADO.md`](ESTADO.md) y los pasos para publicar en [`publicar.md`](publicar.md).

## Lo que la app ya cumple

- **Baja de cuenta desde la app** (5.1.1(v)): Perfil → Ajustes → Eliminar cuenta. Se completa al instante con la RPC `delete_my_account` (migración `20261221000100_delete_my_account.sql`).
- **Política de privacidad** dentro de la app (pantalla de ingreso y Ajustes) y como página pública. El texto sale de `src/features/legal/privacy-policy.json`; las páginas públicas se generan con `node scripts/build-legal-site.mjs`.
- **Cuenta de prueba** para el equipo de revisión: «Entrar con contraseña» en la pantalla de ingreso (es un enlace visible, no una función escondida). Solo entra quien tenga contraseña: las cuentas reales ingresan con código por mail y no tienen una.
- Cifrado: `ITSAppUsesNonExemptEncryption = false` en `app.json`.

## URLs que pide App Store Connect

| Campo | URL |
|---|---|
| URL de política de privacidad | `https://geroram-gif.github.io/PUNTO/privacidad.html` |
| URL de soporte | `https://geroram-gif.github.io/PUNTO/soporte.html` |
| URL de marketing (opcional) | `https://geroram-gif.github.io/PUNTO/` |

Publicación: `node scripts/build-legal-site.mjs` y subir `dist-legal/` a un hosting estático (GitHub Pages desde una rama `gh-pages` aparte, así no se publica el resto de `docs/`).

## Ficha de la app (español, Argentina)

- **Nombre:** PUNTO. Pádel con amigos («PUNTO.» solo ya estaba tomado)
- **Idioma:** Español (México), único. **Países:** Argentina. **Precio:** gratis
- **Subtítulo (máx. 30):** Cada partido cuenta
- **Categoría principal:** Deportes. Sin secundaria.
- **Palabras clave (máx. 100):** `pádel,padel,partidos,ranking,estadísticas,amigos,duplas,grupo,resultados,cara a cara`
- **Texto promocional (máx. 170):** La app donde tu grupo de pádel guarda su historia. Cargá los partidos y mirá quién va primero, con quién rendís más y cómo viene el cara a cara.
- **Descripción:**

  PUNTO. es la app social de pádel amateur para tu grupo de amigos. Cargás los partidos en tres pasos y la app arma todo lo demás.

  - Rankings por grupo: desde 5 partidos, con una barra que te muestra cuánto falta.
  - Duplas: con quién ganás más.
  - Cara a cara: cómo viene la historia contra cada rival.
  - Tu perfil global, que ves solo vos.
  - Pósters para compartir el resultado en historias.

  Sin feeds públicos, sin publicidad y sin rankings globales: es para vos y tus amigos. Entrás con el mail y un código, sin contraseñas. Podés eliminar tu cuenta cuando quieras desde Ajustes.

- **Qué hay de nuevo (1.0.0):** Primera versión en el App Store.
- **Clasificación por edad:** 4+. No hay chat ni contenido público.

## Privacidad de la app (App Store Connect → Privacidad de la app)

«¿Recopilan datos de esta app?»: **Sí**. Ningún dato se usa para seguimiento (tracking) ni se comparte con terceros para publicidad.

| Tipo | Dato | Vinculado a la identidad | Uso |
|---|---|---|---|
| Información de contacto | Dirección de correo | Sí | Funcionalidad de la app |
| Información de contacto | Nombre | Sí | Funcionalidad de la app |
| Contenido del usuario | Otro contenido del usuario (partidos y grupos) | Sí | Funcionalidad de la app |
| Identificadores | ID de usuario | Sí | Funcionalidad de la app |

Sin diagnósticos, sin identificadores de publicidad, sin ubicación, sin contactos, sin fotos.

## Notas para el equipo de revisión (pegar en «Información de revisión»)

```
PUNTO is a social app for amateur padel groups. Players log matches with their friends and the app derives stats and rankings.

SIGN-IN: Regular users sign in with an email one-time code. To let you review without access to an inbox, we created a demo account that signs in with a password:
  1. On the first screen tap "Entrar con contraseña" (Sign in with password).
  2. Email:    <MAIL DE LA CUENTA DE PRUEBA>
     Password: <CONTRASEÑA>
The demo account already belongs to a group with matches, so rankings and head-to-head are populated.

ACCOUNT DELETION: Profile tab → gear icon (top right) → "Eliminar cuenta" → confirm. The account is deleted immediately. Please use your own email (code sign-in) if you want to test deletion without losing the demo account.

PRIVACY POLICY: also available in-app (sign-in screen and Settings → "Política de privacidad").

The app is in Spanish (Argentina). It has no in-app purchases, ads, tracking or public user content.
```

## Capturas de pantalla

- Se subieron 7 de 1206 × 2622 (iPhone de 6,3"). App Store Connect las usa para todos los tamaños.
- Sacarlas con la cuenta demo, sin barra de estado y sin datos de personas reales.

## Para cada versión nueva

- [ ] Migraciones aplicadas en producción antes que la app.
- [ ] Build procesada por Apple y probada en un iPhone real (lista en [`publicar.md`](publicar.md)).
- [ ] La cuenta demo entra con su contraseña y tiene un grupo con partidos.
- [ ] «Qué hay de nuevo» y capturas al día si cambió lo que se ve.
- [ ] Privacidad de la app al día si se guarda un dato nuevo. Si cambia la política, actualizar app y web a la vez.
- [ ] Versión de la ficha igual a la de `app.json` y build seleccionada.

La contraseña demo y el teléfono de contacto están solo en App Store Connect. No van en este repo.
