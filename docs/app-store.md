# Publicar PUNTO. en el App Store

Lo que hay que cargar en App Store Connect y lo que tiene que estar listo antes de mandar a revisión. La build de TestFlight y el `ascAppId` ya están (ver [`testflight.md`](testflight.md)).

## Lo que la app ya cumple

- **Baja de cuenta desde la app** (5.1.1(v)): Perfil → Ajustes → Eliminar cuenta. Se completa al instante con la RPC `delete_my_account` (migración `20261221000100_delete_my_account.sql`).
- **Política de privacidad** dentro de la app (pantalla de ingreso y Ajustes) y como página pública. El texto sale de `src/features/legal/privacy-policy.json`; las páginas públicas se generan con `node scripts/build-legal-site.mjs`.
- **Cuenta de prueba** para el equipo de revisión: «Entrar con contraseña» en la pantalla de ingreso (es un enlace visible, no una función escondida). Solo entra quien tenga contraseña: las cuentas reales ingresan con código por mail y no tienen una.
- Cifrado: `ITSAppUsesNonExemptEncryption = false` en `app.json`.

## URLs que pide App Store Connect

| Campo | URL |
|---|---|
| URL de política de privacidad | `<base pública>/privacidad.html` |
| URL de soporte | `<base pública>/soporte.html` |
| URL de marketing (opcional) | `<base pública>/` |

Publicación: `node scripts/build-legal-site.mjs` y subir `dist-legal/` a un hosting estático (GitHub Pages desde una rama `gh-pages` aparte, así no se publica el resto de `docs/`).

## Ficha de la app (español, Argentina)

- **Nombre:** PUNTO.
- **Subtítulo (máx. 30):** Cada partido cuenta
- **Categoría principal:** Deportes. Secundaria: Estilo de vida o Social (opcional).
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
- **Clasificación por edad:** responder el cuestionario sin contenido sensible; esperable 4+. No hay chat ni contenido público.

## Privacidad de la app (App Store Connect → Privacidad de la app)

«¿Recopilan datos de esta app?»: **Sí**. Ningún dato se usa para seguimiento (tracking) ni se comparte con terceros para publicidad.

| Tipo | Dato | Vinculado a la identidad | Uso |
|---|---|---|---|
| Información de contacto | Dirección de correo | Sí | Funcionalidad de la app |
| Información de contacto | Nombre | Sí | Funcionalidad de la app |
| Contenido del usuario | Otro contenido del usuario (partidos y grupos) | Sí | Funcionalidad de la app |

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

- iPhone 6.9" (1320 × 2868) es obligatorio; Apple escala para los demás tamaños. Se pueden sacar con un iPhone con pantalla grande o con un simulador.
- Sugerencia de orden: Inicio, Grupo con ranking, Nuevo partido (cancha), Resultado (póster), Cara a cara, Perfil.
- Usar la cuenta de prueba con datos para que no se vean pantallas vacías.

## Lista antes de mandar a revisión

- [ ] Migración `delete_my_account` aplicada en el Supabase de producción.
- [ ] Cuenta de prueba creada (Supabase → Authentication → Add user, con «Auto confirm user») y cargada con un grupo y partidos.
- [ ] Build `1.0.0` procesada por Apple y probada en un iPhone real (ingreso con código, ingreso con contraseña, cargar un partido, compartir, eliminar una cuenta de prueba).
- [ ] Páginas públicas publicadas y URLs cargadas en App Store Connect.
- [ ] Ficha, capturas, privacidad de la app y notas de revisión completas.
- [ ] Versión de la ficha = `1.0.0` y build seleccionada.
