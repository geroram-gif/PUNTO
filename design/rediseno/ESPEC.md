# PUNTO. · La cancha tiene memoria.

> Especificación del rediseño aprobado el 18/12/2026 (salió en la 0.2.0). Nombres y cifras son de ejemplo. Si difiere de la app publicada, vale la app.

**Dirección de producto y movimiento para iPhone · Propuesta para Opus · Base `main`**

La primera noche, Tomi abre PUNTO y ve a Caro, un 7-5 en el tercero y «Debut y victoria.». Meses más tarde, toca a Nico y se encuentra con un 8-2 listo para mandar al grupo. La gracia es reconocer a los cuatro que estuvieron ahí. Cada pantalla debería poder contar algo así con una mirada.

[Ver las cinco pantallas y reproducir el movimiento](./punto-redesign-preview.html). Son escenas de demostración en distintos momentos. La primera es el debut. Las demás muestran un grupo con historia. Los retratos son ilustraciones vectoriales de muestra. En producción se mantienen las iniciales y los colores de cada jugador, sin inferir su apariencia ni requerir fotos. La quinta pantalla es Cara a cara. Resultado tiene su propia composición y secuencia en §4.

## 1 · Mapa de producto

| Destino | Pregunta que responde | Primera lectura | Al tocar |
|---|---|---|---|
| Inicio | ¿Qué pasó en la cancha? | Última postal personal, accesos a grupos, diario privado | Detalle de partido o Resumen del grupo |
| Grupos | ¿Cómo venimos entre nosotros? | Un grupo activo y sus cuatro secciones | Cambiar, invitar, administrar, ver un cruce |
| Partido | ¿Quién jugó y cómo salió? | Modal de tres decisiones | Guardar una vez y abrir Resultado |
| Perfil | ¿Qué historia tengo yo? | Identidad y balance personal en todos mis grupos | Desglose, ranking de un grupo, historial, compañeros y rivales |
| Resultado | ¿Qué nos llevamos de este partido? | Ganadores, sets y una consecuencia real | Compartir, ver detalle, volver al grupo o abrir un cruce |
| Cara a cara | ¿Cómo venimos vos y yo acá? | Marcador entre dos personas dentro de un grupo | Elegir rival o grupo, ver partidos, compartir |

**Barra inferior.** Mantener el orden Inicio / Grupos / Partido / Perfil. Superficie crema, esquinas superiores de 26 pt, tres destinos con indicador navy detrás del ícono activo y rótulo persistente. El único botón de alta es el + coral con el texto «Partido». Abre el modal y conserva la pestaña anterior. La pastilla de selección viaja por detrás del + sin elegirlo. En las rutas del stack de Grupos, incluida Cara a cara, conservar navegación de retorno. Para el póster inmersivo ocultar la barra mientras esa ruta tiene foco y restaurarla al volver. Guardar el origen para que «Atrás» vuelva a Perfil, Grupo o Resultado sin duplicar el stack.

**Jerarquía.** Inicio no muestra anillo, porcentaje, resumen de ganados, racha, mejor racha ni progreso al ranking. Grupos habla de una sola mesa de amigos. Perfil es privado. Los posteos se generan solo por acción explícita de compartir. Sin muro público, puntos, reservas, algoritmos, clasificaciones globales ni pantallas nuevas en la barra.

**Qué se mantiene del prototipo.** Nombres de componentes, reglas, permisos, invitaciones, edición y navegación funcional de las seis escenas de `design/prototype/App.dc.html`. Esta propuesta cambia composición, entrada progresiva y animaciones de `design/tokens.json`. Todo número de producción sale de partidos. La UI recibe texto, datos de accesibilidad, puntos y estados desde los view-models.

## 2 · La portada, el grupo y la ficha personal

### Inicio · «Hola, Tomi.»

1. Área segura, marca crema con punto coral, avatar a Perfil, fecha local y saludo Sora 35 con un trazo lime bajo el nombre. Evitar dibujar sobre las letras.
2. Postal entera de 350 pt, radio 26. Mitad superior lime en la primera victoria, lilac en la primera derrota. Grupo y día en una línea propia. Título de dos líneas y paleta ilustrada. Corte de entrada de club con dos muescas de 10 pt y línea discontinua. En la parte crema, cuatro identidades, dos filas, sets en columnas tabulares y «Ver partido». Un único toque y una sola lectura de VoiceOver. En el debut ganado aparece «Vos y Caro» sobre «Nico y Fran» y 6-3, 4-6, 7-5. Si perdió, la pareja ganadora queda arriba y el título dice «Se viene revancha.». Si es uno de varios, usar «Ganaste con Caro.» o «Ganaron Nico y Fran.» según corresponda. Un 7-6 no habilita inventar cómo se vivió el partido.
3. «Tus grupos» muestra dos accesos directos ordenados por actividad reciente, con nombre, avatares, integrantes y última fecha en renglones separados. «Ver todos» abre `GroupSwitcherSheet` con crear/unirse. Con un grupo, tarjeta ancha y «Gestionar» con las mismas acciones. Evitar ocultar crear/unirse cuando solo hay un grupo. La tarjeta abre `openGroup(actions, id, 'resumen')`.
4. Debajo aparecen hasta tres partidos distintos de los grupos propios, en orden de fecha, secuencia e id descendente, con grupo, día, ganadores y sets. Derivar la postal de `newestFirst(playerStats(c.myMatches, me).matches)[0]`. En `main`, `c.myMatches` incluye partidos de grupos propios en los que el usuario no jugó. Para el diario filtrar el id de la postal **antes** de tomar tres. Si no participó, hablar en tercera persona. Omitir la sección sin contenido. Conservar la hoja de detalle y sus permisos.

### Grupos · «Los del Jueves»

- El nombre completo con chevrón abre el selector cuando hay más de un grupo. Con uno, queda el nombre y se accede a crear/unirse desde opciones. En el extremo derecho, Invitar y engranaje de ocho dientes, cada uno con área propia de 44×44. Miembros apilados con borde de superficie, recuentos e invitados. Con nombre largo, herramientas en fila superior o nombre multilínea. Conservar solicitudes pendientes de administración y volver cuando corresponda.
- **Resumen** muestra una noticia concreta del grupo, por ejemplo la dupla destacada si cumple el mínimo, o el último partido si todavía no hay dupla. Puede seguir tu puesto local o las plazas que faltan. Cada dato aparece una vez. Una rivalidad editorial requiere cinco cruces en ese grupo. Si se destaca un partido, excluirlo de la lista de la misma vista.
- **Ranking** usa el encabezado lilac como primera fila. Solo para alguien clasificado, corona coral y «#1 · Fran · 13 de 16 · 81%». La tabla crema empieza en el segundo puesto. En empate por el primero, una cabecera «Puesto compartido» y filas =1 con idéntico peso para todos los líderes. Respetar los saltos posteriores. `groupRanking` ordena por proporción exacta, ganados, proporción de sets y nombre. El nombre ordena los empates sin romperlos. Filas ≥52 pt, abreviaturas PJ, G y % con lectura expandida. «Vos» también se subraya. Otra persona abre Cara a cara con ese id y ese grupo. La fila propia no abre un duelo consigo mismo.
- **Provisorios** tiene cinco segmentos iguales, 4 pt entre ellos, texto «3 de 5 partidos» y ningún puesto. Si nadie clasifica, empezar por este bloque, sin podio vacío. Con cero partidos de grupo mostrar a sus integrantes y la explicación una vez. En el quinto partido de cada persona pasar a la tabla, recalcular el orden completo y retirar la barra.
- **Partidos** ofrece el archivo entero, con detalle, invitado, formato, fecha y «Corregido». Respetar quién puede corregir y borrar. **Duplas** muestra duplas del mismo lado, destaca a partir de tres y separa las provisorias con «1 partido juntos» o «2 partidos juntos». Mantener «Ver más» y «Ver menos».
- Al elegir grupo desde el selector, actualizar `actions.selectGroup`, cerrar hoja, conservar sección si el cambio fue dentro de Grupos y volver al inicio de esa sección. Al llegar por una tarjeta, obedecer el parámetro de sección aunque la ruta esté montada. Reiniciar expansión, rival y estados de hojas del grupo anterior. Conservar `GroupOptionsSheet`, su confirmación «Sí, salir del grupo», el aviso de transferencia del único admin, errores y `actions.leaveGroup → leave_group`. Tras éxito, respetar el grupo que el store deje activo o el vacío de crear/unirse. Si falla, no retirar el grupo de la vista.

### Perfil · «Tomás»

Identidad arriba, ajustes a la derecha y alcance «Perfil global · 2 grupos». Fondo Night Blue hasta la barra. El primer bloque usa dos columnas de 170 pt separadas por 10. Debajo, tres piezas crema de igual ancho. Luego, puesto contextual en navy elevado, racha coral y accesos «Historial» y «Rivales». Al desplazar, «Por grupo», «Compañeros» y privacidad. Abrir el desglose de sets y mejor racha desde el balance. Evitar repetir valores en una segunda cuadrícula.

**Resolver la aritmética del tablero.** La ilustración de marca combina 76% y 48. Con 48 partidos, 36 victorias dan 75% y 37 dan 77% al redondear. Para conservar los dos números en la maqueta, se muestra una vista de forma reciente identificada como «Últimos 25 partidos» (19/25) y al lado «48 partidos · En total». Las tres piezas de abajo son históricas, 35 ganados, 13 perdidos, mejor racha 9. La racha actual es de 6 victorias. Para producción, **iniciar siempre en el porcentaje global real** (35/48 → 73% en este ejemplo). Propuesta opcional de la maqueta, disponible si hay más de 25, tocar el bloque lime y elegir «En total» o «Últimos 25 partidos» en hoja. Calcular con `playerStats(gs.matches.slice(-25), me)`. No introducir un umbral estadístico, una preferencia persistida ni un 76% fijo. Si se mantiene solo la vista global, usar 73% en este ejemplo.

**Puesto local.** Etiquetar siempre el grupo, por ejemplo «Los del Jueves · #2 de 5». El denominador es la cantidad de clasificados, aunque haya 6 miembros. Usar el grupo activo si hay puesto. Si es provisorio, mostrar progreso en esa tarjeta y permitir elegir otro grupo en «Por grupo». Para el trazo, reconstruir en el VM los últimos ocho cierres de partido del grupo con `rankOf` sobre prefijos cronológicos de ese mismo grupo. Tomar solo posiciones válidas y mantener el mismo conjunto de miembros de referencia. Indicar «Puesto reconstruido con los integrantes actuales» al abrir. Si no hay dos puntos, omitir el trazo. No inventar una subida. Un empate se escribe «=2».

**Historial** abre todos los partidos propios, desde recientes, con grupos y marcadores desde tu lado. No limitar para siempre al `.slice(0,5)` de la portada. **Rivales** agrupa por rival y grupo e indica el ámbito en cada fila. Si se muestra una suma entre grupos, pedir grupo antes de abrir un duelo. Nunca pasar el total agregado como si fuera el de `groupIds[0]`. Para compañeros, distinguir frecuencia de juego de dupla destacada. Si la racha es de derrotas, mostrar el dato sobrio en el desglose y omitir el bloque festivo. No predecir parejas.

## 3 · De cero a cinco, sin relleno

Hay cuatro muestras independientes. El perfil cuenta participaciones personales únicas, el ranking cuenta partidos de cada integrante en un grupo, la dupla cuenta coincidencias del mismo lado, el duelo cuenta lados opuestos en ese grupo. Las transiciones de presentación de Inicio y Perfil nunca habilitan por sí mismas ranking o veredicto.

| Situación | Inicio | Perfil | Grupo y siguiente gesto |
|---|---|---|---|
| Sin grupo | «¿Con quién jugás?» con cancha y pelota, «Crear un grupo» y «Tengo una invitación» | Nombre, ajustes, privacidad | Sin listas fantasma. Partido conserva la salida a crear/unirse. Respetar IntroModal y deep link pendiente |
| Con grupo, 0 propios | «La cancha está lista.» y acceso al grupo. Si jugaron otros, contar su partido con nombres | «Tu historia arranca con el primer partido.» y membresías | Invitar, administrar y explicar el botón Partido. Sin porcentajes 0/0 |
| 1 propio | Postal de debut. Una victoria o una revancha, una sola vez | «1 partido» en lilac, «Con Caro · Los Pibes» y fecha. Tocar para ver sets y rival. Sin anillo, récord, promedio ni racha de uno | «1 de 5 partidos». Si jugó uno en ese grupo, faltan 4 |
| 2–4 propios | Última postal y diario sin repetirla | «Ganaste 2 de 3.» o «Jugaste 3 partidos.» si no ganó. Si ganó al menos dos seguidos puede decir «2 al hilo.» en lugar del balance. Desglose al tocar | Provisorios por grupo. En 4/5, «Falta 1 partido». Desde el tercero juntos se puede destacar esa dupla |
| 5 o más propios | Se mantiene el diario, sin convertirlo en tablero | Bento completo, con racha de victorias solo desde dos consecutivas y puesto cuando corresponde | 3 en un grupo + 2 en otro no clasifica en ninguno. Un 5.º cruce habilita el titular de ese duelo, incluso si fueron rivales en otras fechas o compañeros en otras |

**Lenguaje.** Crear un único `plural(n, singular, plural)` para texto, accesibilidad, compartibles y vacíos. Probar «0 partidos / 1 partido / 2 partidos», «1 ganado / 1 perdido», «1 victoria / 2 victorias», «1 set ganado / 2 sets ganados», «1 cruce / 2 cruces», «1 grupo / 2 grupos», «1 miembro / 2 miembros», «1 invitado / 2 invitados», «1 dupla / 2 duplas», «Falta 1 jugador / Faltan 2 jugadores». Para un miembro, «Ya estás en el grupo.» y para más, «Ya son 4.». Usar «Ganaste tu primer partido.» cuando corresponda, jamás «Volviste a ganar.» en el debut. Sin emojis.

## 4 · Los tres gestos de carga y los dos pósteres

### Nuevo partido · Un borrador, tres pasos

Mantener `/match/new` y `Draft` en el padre, con `step: 1 | 2 | 3` y dirección efímeros. Sin barras de navegación de fondo ni cuatro rutas nuevas. Encabezado crema con volver, cerrar, leyenda «Paso 2 de 3», contexto de grupo y día, progreso de 6 pt. Avanzar por botón, retroceder sin perder nada. Al cerrar con cambios ofrecer «Seguir cargando» y «Descartar». Al volver atrás desde la revisión se vuelve al paso 3. Sin avance automático tras el cuarto jugador.

1. **Grupo y fecha.** Tomar grupo de la ruta, grupo actual o primer grupo propio válido. Hoy preseleccionado, Ayer, Otra fecha con DateTimePicker local y máximo hoy. Botón «Elegir jugadores». En corrección, grupo bloqueado y datos precargados. Si se cambia de grupo al volver con jugadores o sets, confirmar «Al cambiar de grupo se borran las parejas y el resultado.» y limpiar también sets, avisos e invitado en curso. Mantener fecha. En `main`, `selectGroup` por sí solo deja los sets.
2. **Cancha y cuatro jugadores.** «¿Quiénes jugaron?» Cancha SVG apaisada 350×194, margen interior 13, fondo navy, líneas crema, red vertical al centro. A a la izquierda y B a la derecha. Dos plazas por lado de arriba hacia abajo, orden A1, A2, B1, B2. Solo el próximo hueco lleva contorno coral y «Elegí abajo». En el selector de 3 columnas de ≈111 pt, avatar, nombre de hasta dos líneas con altura adaptable, placa A o B y borde navy al seleccionar. Mantener los seleccionados legibles, sin deshabilitarlos con opacidad. Tocar una plaza ocupada libera su índice. Tocar a alguien ya asignado informa en qué pareja está y cómo quitarlo. No duplicar. «Sumar invitado» usa el formulario existente y asigna el primer hueco tras éxito. Invitados con anillo punteado y etiqueta. Un solo mensaje local, «Falta 1 jugador.» o «4 de 4». Con cuatro ids distintos, «Seguir al resultado». Si los cuatro lugares están llenos, informar que se debe liberar uno antes de sumar un quinto.
3. **Formato, sets y revisión.** Mantener «1 set», «Mejor de 3» y «2 + súper». Los nombres de cada pareja acompañan el marcador. Botones −/+ de al menos 44 pt junto a cada valor. Para acelerar, proponer atajos de marcador completo por fila como «6-4», «6-3», «7-5», «7-6» e invertir lados, siempre editables, sin preselección. Nunca elegir un ganador manualmente. `analyze` controla visibilidad, errores, validez y ganador. Set normal 6-0 a 6-4, 7-5 o 7-6. Súper desde 10 con diferencia mínima de 2, exactamente 2 por encima de 10. Solo mostrar tercero si quedaron 1-1 con dos sets válidos. En cambio de formato, limpiar el tercero incompatible. Guardar solo visibles. Mostrar una indicación por vez, «Completá el segundo set.» o el error local. «Revisar partido» abre la hoja `MatchSummary` con grupo, fecha, formato, cuatro nombres, sets y quién ganó. «Confirmar y guardar» bloquea doble toque. En error conservar hoja y borrador, «Reintentar». En alta exitosa, `router.replace('/result/' + id)`. Corrección vuelve al detalle recalculado sin festejar como alta.

### Resultado · El recuerdo del partido

Sobre navy, cabecera con volver y compartir. Póster vertical de 350 pt, marca, grupo y fecha. Avatar doble y nombres de ganadores, «Ganaron», marcador Sora centrado y nombres de los rivales. Desde el lado ganador, invertir **cada** set si ganó B. Un set en 94 pt, dos en 62, tres en 40 o dos filas tabulares si hay un 12-10. Medir con el ancho real. Una sola historia debajo. «Debut y victoria.» para la primera, «6 al hilo.» para una racha ganadora real, «Arriba de todos.» si acaba de alcanzar el primer puesto sin empate, «Se viene revancha.» si perdió o «Ganaron Caro y Fran.» si quien cargó no jugó. La corona corresponde al primer puesto y las pelotas a una racha. Para el resto, una pelota suelta. El pulso de éxito confirma el guardado de todos. Una derrota no recibe corona ni cargada.

Para un partido atrasado, reconstruir antes y después hasta su clave cronológica y hablar en pasado, o preferir solo el resultado. No asignarle la racha de hoy. Para un partido ajeno, ninguna consecuencia personal. «Compartir resultado» abre vista previa. «Ver el grupo», «Ver detalle» y acceso al cruce son secundarios. Una apertura histórica, un refresco o un retorno desde Compartir no repiten la celebración.

**Exportación común.** Mantener `ShareCardSheet`, `captureRef` y `Share.share`, PNG 1080×1350 (4:5) y proponer «Historia» 1080×1920 (9:16). Renderizar cada formato en su propia proporción, con fondo a sangre, margen horizontal de 84 px y 250 px de resguardo superior e inferior en Historia. Congelar valores finales, fuentes cargadas, logos e ilustraciones vectoriales. Sin controles, notch, indicadores, códigos de invitación ni historial privado. Previsualizar nombres de pila y grupo antes de enviar. Exportar solo tras acción del usuario. Conservar texto alternativo si falla la captura y no mostrar éxito al cancelar. La salida es el menú de iOS, sin prometer publicación directa.

### Cara a cara · Tomi contra Nico

«Los del Jueves» cambia el ámbito y el nombre del rival abre la selección. Al cambiar de grupo, descartar un rival ajeno y ofrecer a los integrantes disponibles excepto el propio. Si es el único integrante, mostrar «Todavía no hay rivales en este grupo.» sin llamar al motor con un id inexistente.

Póster coral con marca, seis puntos, dos caras, «8-2», «Hay historial.» y «LA CANCHA TIENE MEMORIA.». Tomi siempre a la izquierda, Nico a la derecha, aun si el rival lidera. Debajo, 80% Tomi / 10 partidos / 20% Nico. El gráfico usa los últimos cinco cruces del grupo, del más viejo al más nuevo, con barras pareadas por sets ganados, escala común 0–2, fecha y texto 2-0, 1-2, 2-1, 2-0 y 2-1. El súper vale un set. Usar `hr.meetings.slice(0, 5).reverse()` y `setsFor` según el lado real de Tomi. Un cero no tiene barra ficticia. La tabla accesible equivalente incluye fecha, nombres, sets y ganador. «Ver los 10 cruces» abre la lista completa de más reciente a más antiguo, con detalle por id. Las coincidencias de compañeros se cuentan aparte.

| Cruces del grupo | Tratamiento |
|---|---|
| 0 | «Todavía no se cruzaron.» Si jugaron juntos, mencionarlo. Sin marcador, porcentajes ni compartir |
| 1–4 | «Muestra chica.» y «1 cruce. Todavía no hay veredicto.» o plural correcto. Mostrar resultado factual, sin proclamar superioridad. Al compartir mantener esa cautela |
| 5+ | Consumir `h2hHeadline`. Diferencia 0–1, «Mano a mano.». Diferencia 2, «Viene ganando Nico.». Desde 3, «Hay historial.». El subtítulo del motor identifica al líder |

## 5 · Sistema gráfico y SVG listos para portar

| Token | Hex | Uso |
|---|---|---|
| Night Blue | `#19283B` | Fondo, tinta, selección y cancha |
| Punto Coral | `#FF7855` | Partido, cierre de flujo, corona y duelo |
| Warm Cream | `#FFF8ED` | Lectura, marcador, tabla, barra e inversos |
| Match Lime | `#DCEB82` | Victorias, pelota, trazos y pareja A |
| Social Lilac | `#B9A6F2` | Volumen, grupo, líder y pareja B |
| Graphite | `#394457` | Texto secundario sobre crema, fondos de selector y contornos |

La tinta sobre coral, lime, lilac y crema es navy. En navy, crema para lectura y tonos vivos para énfasis. Usar graphite **como tinta sobre crema**, nunca como texto pequeño sobre navy. Para superficie elevada, usar el `navy2` existente. Mantener todos los hex en `src/theme`. Márgenes de 20, intervalos 8/10/12/16/20/24, radios 20 o 26–28 para héroes, pastillas completas. 390×844 es referencia, las áreas seguras vienen de insets. La maqueta reserva 59 arriba y 34 abajo. No replicar el marco del teléfono en la app.

Sora 800 para titulares, 26–35 pt en pantalla, 38–40 en postales, 60–66 en bento, hasta 132 en 8-2. Inter 500/600/700 para cuerpo 15–17, metadatos 13–14 y etiquetas 12. Cifras tabulares en tablas y marcadores, espaciado negativo solo en títulos. Medir 100%, 10-10 y 12-10, permitir redistribución. Sin recortar la caja de Sora en iOS.

### `src/components/ui/Doodles.tsx`

Exportar cinco componentes puros, props `size`, `style` y color por token. Conservar proporciones de viewBox, extremos y uniones redondos, sin filtros ni sombras. Un contenedor no accesible, `pointerEvents="none"`, `accessible={false}`, `accessibilityElementsHidden`. Si el gráfico comunica un dato, el contenedor padre lo narra. El archivo HTML incluye los mismos símbolos. Las medidas siguientes son unidades de SVG.

| Símbolo y viewBox | Geometría exacta | Aplicación |
|---|---|---|
| Crown · 0 0 52 40 | Path `M8 34 3 10 18 22 24 4 33 20 48 6 43 31Q24 31 8 34Z`, relleno coral, trazo navy 3.2. Rotar −8° alrededor de (26,20) en el contenedor | 50×40 sobre #1 en lilac. Sobre navy usar contorno crema o coral sin relleno |
| BouncingBalls · 0 0 108 118 | Grupo sin relleno, navy 2.8. `M66 22A18 18 0 0 1 101 21` con guiones 9 6. Segundo Path `M55 39A22 22 0 0 1 98 43M42 57A25 25 0 0 1 91 65M26 72A28 28 0 0 1 81 84`. Pelota al frente en (4,50), 67×67. Subvista 0 0 60 60, círculo (30,30) r27.5 lime, trazo navy 2.6. Costuras `M5 40Q26 37 26 3M34 57Q34 26 55 21` sin relleno, mismo trazo | Racha ganadora. Los ecos son posiciones de movimiento, no cantidad de triunfos |
| Sparkline · 0 0 120 50 | Muestra `M4 43 19 30 34 35 50 20 65 26 81 13 97 18 115 5M103 5 115 5 113 17`, lime 3.5, sin relleno. Producción recibe `points` del VM. Distribuir x 4…115, y 5…43 con el mejor puesto arriba, constante en 24 si empatan. Punta en dirección del último tramo, acortada si sale del viewBox | 123×52 sobre navy. No usar la muestra estática para datos reales |
| LimeSwipe · 0 0 112 27 | `M7 18Q43 7 101 4M4 24Q52 10 108 9M24 22Q55 14 103 15` sin relleno, lime 6 | Detrás del nombre en Inicio, 91×20, rotación 3°, escala vertical .63. Omitir si invade texto |
| DotGrid · 0 0 40 26 | Seis círculos r4. Producto cartesiano de x = 6,20,34 e y = 6,20. Coral en navy, navy en lilac o coral | Firma en esquina de tarjeta, 34×22 o 41×26. No usar como control de opciones |

**Otras piezas.** En `ui/Icon.tsx`, reemplazar el sol de `settings` por el símbolo `gear` del HTML. ViewBox 24, centro 12,12, círculo central r3.5 sin relleno, contorno cerrado navy o crema de 1.85. Ocho sectores de 45°, en cada uno tomar ángulos −22.5°, −14°, −9°, 9°, 14° y radios 8.05, 8.05, 10.45, 10.45, 8.05. Coordenadas (12 + r sen θ, 12 − r cos θ), unir con L y cerrar Z. Convertir una vez a Path. La paleta del debut corresponde al símbolo `racket` y la cancha a `.court > svg`. Para RN, portar sus primitivos a `CourtArt.tsx`, mantener las plazas como controles nativos por encima del SVG.

## 6 · Coreografía táctil

**Intención.** Primero responde el objeto que se tocó, después se entiende adónde fue. Al guardar, una sola celebración corta. Los cambios de datos en segundo plano se actualizan en silencio. «Ver movimiento» en el HTML es una muestra visual con Web Animations. Las constantes y los pulsos siguientes son la especificación nativa, sujetos a prueba física.

**Convenciones de la tabla.** S(d,k,m) significa `withSpring(destino, { damping: d, stiffness: k, mass: m, reduceMotion: ReduceMotion.System })`. T(ms) significa `withTiming` con `Easing.bezier(.2,.8,.2,1)` y `reduceMotion: ReduceMotion.System`, salvo donde se indique otra curva. En los builders aplicar `.reduceMotion(ReduceMotion.System)`. Duración de un resorte determinada por su física. X/Y en pt y demoras en ms. Importar `* as Haptics` de `expo-haptics`. Cada código corresponde a una llamada exacta desde el evento JS, con rechazo capturado y sin esperar para navegar.

| Código | Llamada |
|---|---|
| L | `void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})` |
| TICK | `void Haptics.selectionAsync().catch(() => {})` |
| OK | `void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})` |
| AVISO | `void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {})` |
| ERROR | `void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {})` |
| — | Ninguna llamada |

| Evento | Movimiento exacto | Pulso y momento |
|---|---|---|
| Botón, Partido, enlace o tarjeta táctil | Al presionar, escala 1→.955 en botón o .978 en tarjeta, S(25,620,.62). Al soltar o cancelar, 1 con S(15,410,.64). Sin mover la caja táctil | L en `onPress` aceptado, una vez. Cancelación, scroll o disabled — |
| Inicio, Perfil, Resumen con datos listos | `FadeInDown.springify().damping(18).stiffness(220).mass(.82).delay(i*55).reduceMotion(ReduceMotion.System)`. Entrada desde +20 y opacidad 0. Agrupar minis como un bloque, i entre 0 y 4 | —. Una vez por montaje real, nunca al refrescar, remontar celdas o volver del detalle |
| Pestañas del grupo | Medir x y ancho de cada elemento. Deslizar pastilla crema con S(20,345,.78), contenido entrante desde ±16 con S(21,300,.8). Etiqueta nueva activa desde el toque | TICK cuando cambia la sección |
| AppTabBar | Pastilla navy entre centros medidos con S(21,380,.82). Ícono elegido 1→1.12→1, T(100) y S(16,415,.62) | TICK solo al cambiar destino, L para Partido. Respetar tabPress prevenido y long press |
| Abrir/cerrar hoja propia | Desde su altura medida a 0 con S(27,315,.92). Fondo a 60% navy T(210). Cierre T(225). Si ya hay transición nativa, usar una sola | L en disparador. Gesto de cierre — |
| Cambiar grupo, fecha, rival, formato o alcance | Indicador S(20,345,.78). Contenido de reemplazo +14→0 S(21,300,.8) | TICK al cambiar. No añadir otro pulso al selector nativo de fecha |
| Entrar al wizard / salir | Presentación modal de iOS, sin resorte adicional de pantalla. Barra fija. En cierre con borrador presentar confirmación | L al abrir. AVISO solo al solicitar descarte con cambios |
| Paso siguiente / volver | `SlideInRight` y `SlideOutLeft`, ambos `.springify().damping(29).stiffness(320).mass(.86).overshootClamping(true).reduceMotion(ReduceMotion.System)`. Invertir izquierda/derecha al retroceder. Progreso a paso/3 T(310) | TICK por paso aceptado |
| Elegir jugador | Fijar id y plaza inmediatamente. Clon no accesible del avatar desde centro medido a centro de plaza, t 0→1 T(295), x lineal respecto de t, y interpolada menos 4×32×t×(1−t). Escala .86→1.12→1 S(14,380,.62) al aterrizar. Si no se puede medir, solo pop local | L al asignar. Sin segundo pulso al aterrizar |
| Quitar, duplicado, invitado | Quitar escala 1→.82 T(115), revelar plaza. En duplicado remarcar solo su contorno T(240). Invitado nuevo usa la misma entrada tras confirmación | TICK al quitar, AVISO una vez en duplicado, L al asignar invitado |
| + o − / atajo válido | Cifra sube o baja 8 pt y escala 1.16→1 S(15,440,.58). La cifra real cambia al instante, cancelar el resorte previo en taps rápidos | TICK en **cada** cambio efectivo, incluso al restar. Tope sin cambio — |
| Se habilita el desempate | Insertar fila desde +14 S(20,280,.8). Al ocultar, cerrar T(180). Preservar foco y scroll | —. Ya hubo TICK de marcador |
| Revisar / confirmar | Abrir hoja como arriba. Guardando desactiva CTA y muestra progreso accesible. Sin rebote de éxito anticipado | L al revisar. Confirmar — hasta respuesta. ERROR al fallar, una vez por intento |
| Contadores 76%, 48, 8-2 y 6 | Tras 95 ms desde entrada del bloque, T(590) con `Easing.out(Easing.cubic)`. Interpolar enteros de cero al final, ambos lados del duelo con el mismo progreso. En racha T(410). Reserva de ancho final, sin cambios del layout | —. VoiceOver recibe solo el valor final. Sin contar corrigiendo o al refrescar |
| Sparkline y gráfico | Path de longitud L, dasharray [L,L], dashoffset L→0 T(640), punta en últimos 90. Barras por par desde línea de base, altura 0→h y y base→base−h T(390), demoras i×55 | —. Usar `useAnimatedProps` en Path/Rect, etiquetas quietas |
| Provisorio cambia | Solo nuevo segmento con origen izquierdo escala X 0→1 S(19,330,.7). Al llegar a cinco, reemplazar por su fila de ranking | —. No premiar dos veces el mismo partido |
| Resultado recién guardado | t0 póster .88→1, Y +28→0 S(18,235,.85). t110 marcador .74→1 S(14,260,.72). t215 pelota baja de −42 a 0 T(185) con ease-in cuadrática, rebota a −17 T(130) ease-out y vuelve con S(13,355,.55). En #1 sustituir por corona de −18°, Y −24 a −8°, 0 con S(13,250,.68). t480 entra el pie +12→0 T(250). Termina en reposo | OK único después de alta confirmada, asociado al id nuevo, aun si quien cargó perdió. En corrección, OK al guardar y sin póster nuevo |
| Compartir, cancelar, reabrir, refrescar | Vista previa final y hoja nativa. `RefreshControl` nativo sin animación extra. No reiniciar celebraciones | L al abrir Compartir. Cancelar, volver, carga y refresh — |
| Salir de grupo, borrar, error | Confirmación nativa u hoja. En éxito actualizar store antes de cerrar. Error inline sin sacudir | AVISO al abrir confirmación destructiva, ERROR si falla. Nunca doble impacto |

**Implementación fiable.** La fila específica de la tabla reemplaza el impacto genérico. En botón anidado, solo responde el control accionado. Valores compartidos, transformaciones y contadores en el hilo de UI. Evitar setState por cuadro. Para los números usar un componente animado de texto no editable con nodo de accesibilidad estable. Medir avatares en la misma ventana, sin restar dos veces el scroll o safe area. Si se desplaza, se cambia de paso o se toca otra plaza durante el vuelo, cancelar el clon afectado y revelar el valor real. Montar el panel animado con key de paso, anclar el saliente y excluirlo del árbol accesible hasta desmontar. Ignorar doble avance durante transición. Usar builders memoizados fuera de las filas y un wrapper separado para entrada y presión. No poner la entrada en un nodo que ya se montó vacío durante el esqueleto.

**Reducir movimiento.** Inicializar el estado sincrónico con [useReducedMotion](https://docs.swmansion.com/react-native-reanimated/docs/device/useReducedMotion/) y mantener el listener existente de `AccessibilityInfo` para cambios en vivo. No esperar una promesa con la vista invisible. No usar una bandera tardía que pierda la entrada del primer montaje. Si está activo, omitir builders, demoras, viajes, escalas, rebotes, contadores, trazos y transiciones propias. Al activarlo en plena secuencia cancelar y fijar cada valor final ese mismo cuadro. Conservar selección, presión mediante contorno estático y confirmación por texto. Decisión conservadora para esta propuesta, silenciar también los pulsos personalizados con reducción activa. Fuera de ella, si iOS no entrega un pulso, el gesto igualmente se completa. Nunca forzar `ReduceMotion.Never`. Revisar [entradas y salidas de Reanimated](https://docs.swmansion.com/react-native-reanimated/docs/layout-animations/entering-exiting-animations/) y [Expo Haptics](https://docs.expo.dev/versions/latest/sdk/haptics/).

## 7 · Accesibilidad que se ve

- Área real mínima 44×44 pt, sin solapamientos, incluso en chevrón, engranaje, volver, compartir, plaza, invitado, selector y steppers. Áreas de paso fijo fuera del scroll con reserva de altura del pie y teclado. Al aumentar la letra, pasar grupos y métricas a una columna, jugadores a dos o una, permitir scroll en secciones y tabla en filas de dos líneas. Reducir decoración antes que texto. Nunca cortar fechas, nombres o coordenadas del tanteador.
- Contrastes calculados con luminancia relativa. Navy sobre crema 14,13:1, lime 11,54:1, lilac 6,96:1 y coral 5,73:1. Graphite sobre crema 9,31:1. Verificar AA con colores finales, también en selección, controles e indicadores. El borde distingue un avatar coral sobre un póster coral. Para resultados usar «Ganaste», «Perdiste», «Ganaron…» o «Ganó Nico», además de la posición, el color y el tanteador.
- Todos los tocables llevan `accessibilityLabel`, rol, estado y hint cuando aclara una acción. Ejemplos «Cambiar de grupo. Actual, Los del Jueves», «Opciones de Los del Jueves», «Fede, 3 de 5 partidos para entrar al ranking», «Caro, pareja A, quitar de la cancha», «Sumar un game a Tomi y Caro en el segundo set», «Tomi y Caro ganaron 6 a 3, 4 a 6 y 7 a 5. Ver partido». Para súper, anunciar puntos. No exponer duplicados de un mismo nombre mediante avatar y texto.
- VoiceOver recorre encabezado, contenido, pie y barra en orden. Anunciar una vez «Paso 2 de 3. ¿Quiénes jugaron?» y «Nico, pareja B. 3 de 4». Foco en encabezado al navegar, en primer error al validar y en disparador al cerrar hoja. Durante un guardado deshabilitar confirmación, anunciar progreso y exponer «Reintentar» si falla. El gráfico tiene resumen textual y lista equivalente.

## 8 · Orden de implementación para Claude Opus 5.5

Este documento y la galería son entregables de diseño. No se modificó el checkout. Trabajar luego en rama desde `main`, un PR por fase con revisión de producto. Las rutas siguientes se refieren a esa base, no a archivos auxiliares de otras ramas.

### P0 · Corregir y preservar antes de cambiar pantallas

- [ ] **Plurales.** Editar `src/features/shared/ctx.ts` y los seis `src/features/{home,group,profile,register,result,h2h}/vm.ts`. Centralizar inflexiones y mensajes de paso. Revisar también texto accesible de `src/components/RankingRow.tsx`, `GroupOptionsSheet.tsx`, `PlayerSelector.tsx` y `ShareCard.tsx`. Probar 0, 1, 2 en cada sustantivo. Corregir «1 cruces», «1 partidos», «1 ganados», «Ya son 1» y primer triunfo falso.
- [ ] **Identidad estable.** En `home/vm.ts` exponer `meAvatar: c.av(me,true)`. En `src/features/home/HomeScreen.tsx` sustituir círculo coral fijo por `PlayerAvatar`. Usar el mismo helper en `profile/ProfileScreen.tsx`, `h2h/H2HScreen.tsx`, `register/vm.ts` y `result/vm.ts`. Retirar la inversión de fondo coral de `resAv`. En `src/components/PlayerAvatar.tsx` usar anillo exterior si el fondo coincide, conservar iniciales, invitados y su borde punteado. Seleccionar cambia borde e insignia, nunca la identidad.
- [ ] **Engranaje.** Reemplazar los ocho rayos sueltos en `src/components/ui/Icon.tsx` por el contorno cerrado de §5. En `src/components/GroupHeader.tsx` y `src/features/profile/ProfileScreen.tsx`, diferenciar «Opciones del grupo» y «Ajustes».
- [ ] **Fecha completa.** En `src/features/home/vm.ts` separar `membersLabel`, `lastDateLabel`, `lastDateAria`. En `src/components/GroupCard.tsx` evitar concatenar todo bajo `numberOfLines={1}`. Usar «Hoy», «Ayer», luego `fmtShort` de `src/lib/stats/dates.ts`, con año si cambia. Para fechas largas, etiqueta «Último partido» y fecha en línea propia o tarjeta ancha. Nunca «último partido…». Si no hay fecha, «Sin partidos».
- [ ] **Regresiones de navegación.** Mantener las dos exportaciones de `src/components/GroupOptionsSheet.tsx` y sus callbacks en `src/features/group/GroupScreen.tsx`. No inventar un archivo independiente para `GroupSwitcherSheet`. Conservar `src/components/{RemoteInviteSheet,InviteSheet}.tsx`, `src/lib/invite.ts`, `app/join.tsx`, `punto://join?code=…`, `src/features/onboarding/IntroModal.tsx`, `src/lib/store/PuntoStore.tsx`, `src/lib/supabase/api.ts` y la RPC existente. Preservar `RefreshControl` cuando `isRemote` en Inicio, Grupos y Perfil, con `actions.refresh()` y limpieza en finally. No añadir migraciones para esta propuesta.

### P1 · Base y pantallas

- [ ] Instalar con `npx expo install react-native-reanimated react-native-worklets expo-haptics`, validar dependencias con `npx expo install --check` y revisar `package.json` y `package-lock.json` contra [Expo Reanimated](https://docs.expo.dev/versions/latest/sdk/reanimated/). `react-native-svg`, `react-native-view-shot`, Sora e Inter ya están. Verificar `app/_layout.tsx` y la configuración de Expo antes de añadir plugins. Generar un **nuevo binario TestFlight** con el runtime apropiado a las dependencias nativas.
- [ ] Sincronizar tokens en `design/tokens.json` y `src/theme/{colors,layout,typography,index}.ts`. Crear `src/theme/motion.ts`, `src/components/ui/{Doodles,PressScale,RollingNumber,SlidingPill}.tsx` y `src/components/ui/haptics.ts`. Editar `src/components/ui/{Motion,Button}.tsx`, `src/components/ui/index.ts`, `src/components/ui/reduceMotion.ts`, `src/components/{AppTabBar,SectionTabs,BottomSheet,CourtArt}.tsx`. Mantener nombres públicos de componentes del prototipo.
- [ ] Inicio. Editar `src/features/home/{HomeScreen.tsx,vm.ts}`. Crear `src/components/MatchPostcard.tsx`. Reutilizar `GroupCard` y `MatchCard` con variantes. Retirar `WinRateCard` de la portada. Conservar `src/features/match/MatchSheetHost.tsx`.
- [ ] Grupo. Editar `src/features/group/{GroupScreen.tsx,vm.ts}`, `src/components/{RankingRow,GroupHeader,PlayerStatCard,DuoStatCard,HeadToHeadSummary,MatchCard}.tsx`. Crear `src/components/ProvisionalBar.tsx` en main. Verificar `src/features/navigation.ts` y parámetros en `app/(tabs)/groups/index.tsx`.
- [ ] Perfil. Editar `src/features/profile/{ProfileScreen.tsx,vm.ts}` y `src/components/{StreakCard,MatchHistoryRow,SettingsSheet}.tsx`. Crear `src/features/profile/{ProfileBento,ProfileHistorySheet}.tsx` y `src/lib/stats/rankHistory.ts` con su test de prefijos, empates, correcciones y borrados. Exportar desde `src/lib/stats/index.ts`. Usar `impact`, `rankOf` y `playerStats` existentes. Memoizar por partidos y grupo activo.
- [ ] Registro. Editar `src/features/register/{RegisterScreen.tsx,vm.ts}` y `src/components/{TeamAssignment,PlayerSelector,GuestPlayerForm,MatchFormatSelector,SetScoreInput,MatchSummary}.tsx`. Crear `src/features/register/{GroupDateStep,CourtStep,ScoreStep,PlayerFlight}.tsx`. Mantener `src/lib/store/draft.ts` como contrato de datos y `app/match/new.tsx` como ruta. Corregir la etiqueta del selector a `at < 0 ? '' : at < 2 ? 'A' : 'B'`. Ningún libre recibe A por tener índice −1.
- [ ] Pósteres. Editar `src/features/result/{ResultScreen.tsx,vm.ts}`, `src/features/h2h/{H2HScreen.tsx,vm.ts}`, `src/components/ShareCard.tsx` y, si corresponde para visibilidad de la barra, `app/(tabs)/_layout.tsx`. Crear `src/components/{SocialPoster,MeetingsChart}.tsx`. Verificar entradas `app/result/[id].tsx` y `app/(tabs)/groups/h2h.tsx`. El estado de celebración en memoria se consume una sola vez tras el alta.

### P2 · Criterios para entregar

- [ ] Extender `src/features/__tests__/{vm.test.ts,journey.test.tsx,accounts.test.tsx,loading.test.tsx}`, `src/components/__tests__/{AppTabBar,ShareCard}.test.tsx` y `src/theme/__tests__/tokens.test.ts`. Añadir pruebas de wizard y movimiento en `src/features/__tests__/registerSteps.test.tsx` y `src/components/__tests__/Motion.test.tsx`. Configurar mocks en `jest.setup.ts` si hacen falta. Cubrir rechazo de hápticos, salto con reducción activa y ausencia de doble pulso.
- [ ] Probar primer partido ganado, perdido y cargado por tercero. 3+2 entre grupos. Quinto partido, empate, vuelta a cuatro tras borrado. Dupla 2→3. Duelo 4→5 y cambio de rival y grupo. Edición retroactiva y supertiebreak. Verificar paridad de `design/logic/test.js` y `src/lib/stats/__tests__`. La representación 8-2 debe coincidir con 10 cruces opuestos y 80/20.
- [ ] Recorrer con datos remotos y demo. Carga de invitado y duplicado. Atrás y adelante sin pérdida, fallo de red y reintento sin alta doble, selector, invitación por enlace, salida de último grupo y único admin, refresh en las tres pantallas y share cancelado. Validar permisos actuales tanto de administración como de autor. El historial de cada persona cuenta una sola vez por id.
- [ ] iPhone pequeño, referencia y Max. Dynamic Type grande, VoiceOver, reducción al abrir y al cambiar en vivo. Probar «Juan Ignacio Vega Martínez» y «Los del Jueves de Olivos y alrededores». Capturar reposo, primera entrada y alta real en TestFlight. Verificar que carga/refresh no provocan una segunda entrada y que el botón nunca tapa el último jugador. Probar un partido habitual con amigos y cronometrar desde Partido hasta confirmar. Diez segundos es un objetivo por validar.
- [ ] Antes de cada PR, ejecutar `npx tsc --noEmit`, `npm run lint`, `npm test -- --runInBand`, `npm run test:engine-original` y `npm run format:check`. Entregar capturas y grabación con movimiento normal y reducido. No atribuir estas comprobaciones nativas al HTML.
