# PUNTO. 1.1 · El que ganó, carga.

**Datos nuevos por aprobar.** Turnos semanales por grupo (día, inicio, fin, zona y cero o cuatro IDs), cada fecha del turno con su estado, vínculo opcional partido–fecha de turno, identificador de intento, dispositivos habilitados, preferencias por grupo y constancia de envíos. No se guardan puestos, ganadores ni premios. Falta la URL oficial de App Store.

Abrí [la maqueta](maqueta.html) y tocá el aviso, Fran, 6-4, 6-3 y Guardar partido. El selector recorre 31 ejemplos independientes. Las flechas cambian de ejemplo y reinician la muestra. Permisos, red, simultaneidad, instalación y envíos se simulan localmente.

## Del bolso al resultado

**Cinco toques** con fijos y dos sets de atajo, cuatro dentro de la app. Desbloqueo aparte. Partido sigue siendo el único botón coral de alta.

| Toque | En pantalla |
| --- | --- |
| 1 · Aviso | Nuevo partido con grupo, fecha de inicio del turno y cuatro nombres |
| 2 · Fran | «¿Con quién jugaste?» arma ambas parejas. También si perdiste |
| 3 y 4 · Un marcador por set | «¿Cómo salieron?» Dos filas «Para [pareja]» con 6-4, 6-3, 7-5, 7-6 y «Otro» (−/+). Sin preselección. Avanza la columna, tocar una cifra permite editar y tocarla otra vez la deja igual. Con los sets completos, guardar sigue habilitado |
| 5 · Guardar partido | La revisión queda a la vista, sin hoja adicional en este atajo. Grupo, fecha, formato, parejas, sets y ganador. Bloquear en «Guardando…» |

`analyze` decide ganador y validez. Mantener «Mejor de 3» por defecto, «1 set» y «2 + súper». Tercero solo en 1-1. Limpiar el tercero incompatible al cambiar formato. En súper ofrecer 10-8, 10-7, 10-6, 11-9 y «Otro». Al cerrar con cambios, «Seguir cargando» o «Descartar».

- **No jugaste** • «¿Cómo se armaron?» ofrece las tres combinaciones de los cuatro.
- **Faltó uno, incluso vos** • «Cambiar jugadores por esta vez» → «¿Quién faltó?» → «¿Quién jugó por Mati?». Excluir duplicados y conservar «Sumar invitado». Volver desde los sets lleva a la pantalla anterior. Si las parejas son las mismas, en cualquier orden, los sets quedan. Si cambiaron, «Cambiaron las parejas.» → «Cargar los sets de nuevo» o «Dejar las parejas de antes». «Sumar invitado» usa `add_guest`, con sus límites de hoy, y también está sin fijos. Los candidatos salen siempre de los integrantes vigentes.
- **Sin fijos** • Arranca con vos puesto. «¿Con quién jugaste?» y después «¿Contra quiénes?». Al elegir al cuarto pasa solo al resultado. **Siete toques** con aviso y dos atajos. Cada lugar conserva su posición al quitar a alguien. Al volver con los cuatro completos aparece «Seguir al resultado». «Yo no jugué» saca a quien carga de la lista y pide las dos parejas, nueve toques. «Yo sí jugué» vuelve atrás.

## Un grupo, dos horarios

En Resumen, «Turnos fijos» → «Agregar». Vacío de admin, «Si juegan todas las semanas, les avisamos al terminar» y «Agregar turno fijo». Todos ven los turnos y solo admins los administran (aprobado).

- **Martes 16:30 a 18:00** • Repetición semanal. «Cuatro fijos» exige cuatro IDs distintos vigentes, sin fijar parejas. Invitado con texto y borde punteado, sin avisos. Si alguien se va, avisar solo a los fijos vigentes. «Revisá los fijos» para admin. Precargar los otros tres y completar la vacante por esta vez. Salir del grupo **y borrar la cuenta** quitan a la persona de los turnos. Hoy `process_account_deletion` la deja en `group_members` como «Ex jugador», así que la migración tiene que limpiar los turnos en los dos casos.
- **Viernes 20:00 a 21:30** • Sin fijos. «Si el horario varía, usá uno aproximado». Inicio y fin distintos, hasta 6 horas, zona argentina. Fin anterior indica «Termina el sábado». Tocar fila → «Editar turno». Cambios desde la próxima fecha. «¿Borrar el turno?» → «Sí, borrar turno» cancela pendientes de esa serie y conserva partidos.
- **Quién ve qué** • Admin, todo lo anterior, también desde el engranaje. Integrante, filas sin flecha que no se tocan, sin «Agregar», y «Falta un jugador fijo» sin acción. Con cero turnos, el integrante no ve la sección. Los permisos se validan en la base.
- **Partido** • Un turno se ofrece desde su hora de inicio hasta 24 horas después de terminar, si está pendiente o suspendido. Con un partido que ya lo cerró, elegirlo muestra ese resultado. El aviso abre su fecha aunque haya pasado más tiempo. Sin turno, los tres pasos de hoy. Con turno, ofrecer coincidencias del grupo y día por hora, incluso anoche si sigue pendiente. Preseleccionar solo si es inequívoco. Con dos, elegir. «Otro partido» conserva la carga libre. Solo una carga vinculada cierra esa fecha.

## Tres avisos

| Cuándo y a quién | Título | Cuerpo |
| --- | --- | --- |
| Fin + 10 min, fijos con cuenta o todo el grupo sin fijos | Los del Martes · 16:30 | ¿Quién ganó? El que ganó, carga. |
| 09:00 de la mañana siguiente, mismos destinatarios, solo si sigue pendiente | Los del Martes · Ayer | Todavía falta el resultado de ayer. ¿Cómo salieron? |
| Alta confirmada, resto del grupo, jueguen o no, incluso sin turno | Los del Martes | Tomi y Fran ganaron 6-4 y 6-3. Tomi subió al puesto 1. |

**Hora (aprobada).** Usar la primera mañana a las 09:00 posterior al primer aviso y al día de inicio. Viernes 23:00–sábado 00:30 → sábado 00:40 y 09:00, partido del viernes. Si hay dos turnos, diferenciar también el segundo aviso con hora. Revalidar membresía, permiso, preferencias y estado al enviar. Un envío por tipo y fecha de turno o alta. Ni correcciones ni cancelaciones ni reintentos generan nuevos avisos.

**Resultado.** Comparar puestos del grupo antes y después del alta. Nombrar un ascenso real de un ganador ya clasificado. Si suben los dos, solo el de mejor puesto. Si quedan empatados entre sí, «Fran y Tomi ahora comparten el puesto 1.» Empate con otra persona, «ahora comparte el puesto 1». De =1 a #1, «Tomi ya no comparte el puesto 1.» Sin ascenso, «Bruno y Tomi ganaron 6-4 y 6-3.» Sin descensos públicos, derrotados ni perfil. Con nombres extensos, «Resultado del grupo · 6-4 y 6-3» y detalle adentro. Respetar previsualización de iOS.

**Permiso personal.** Una vez al guardar el primer turno o abrir el grupo como destinatario. Para los demás, al volver al grupo tras la primera carga. «¿Te avisamos? Te avisamos cuando termina el turno y, si falta el resultado, una vez más a la mañana siguiente. También cuando alguien carga un partido.» Sin turno, «¿Te avisamos cuando alguien carga un partido?». «Activar avisos» abre el pedido nativo. «Ahora no» cierra. Si iOS lo negó, «Los avisos están desactivados en el iPhone. Podés seguir cargando desde Partido.» y «Abrir Ajustes». Engranaje → Mis avisos → Turnos, Resultados o «Silenciar este grupo».

## Solo esta vez

- **«Hoy no jugamos»** o «Ese día no jugamos» si cambió la fecha. Para destinatarios y admins. «¿No jugaron? Apagás los avisos de esta vez para todos. El próximo turno sigue igual.» → «Sí, apagar para todos». Queda «Sin avisos» con fecha, hora y **Deshacer** en el grupo hasta la próxima repetición. Reabrir solo los envíos futuros, nunca repetir uno. Un aviso viejo, o elegir esa fecha desde Partido, abre «Figura como no jugado.» con «Deshacer y cargar».
- **Dos cargas.** El primer guardado confirmado cierra la fecha de forma atómica. Un segundo intento independiente ve «Fran se adelantó» con ambas versiones y «Ver el que ya cuenta». «Era otro partido» conserva el borrador como adicional y exige guardar explícitamente. «Era otro partido» y «Cargar otro» usan un identificador de intento nuevo y se guardan sin cerrar la fecha, que conserva su primer partido. Una restricción única en la base impide dos cierres y dos avisos por la misma alta. Si el cierre fue por suspensión, ofrecer Deshacer antes de continuar. No reabrir recordatorios al corregir o borrar un partido.
- **Sin red.** «Sin conexión. Tu partido sigue acá. Volvé a intentar cuando tengas señal.» Conservar borrador e identificador de intento. «Reintentar» recupera el alta propia si ya llegó, o muestra el conflicto si otro se adelantó. Sin aviso ni festejo anticipado.

## Lo que cambió

**Se mantiene la pantalla Resultado de la 1.0** y su lógica (`src/features/result/vm.ts`), para todos los partidos. Se suman tres cosas. Primero, «Partido guardado · Turno cerrado», solo en el partido que cierra la fecha. Segundo, una historia nueva, «Subiste al puesto 2.» o «Compartís el puesto 2.», después de «Arriba de todos.» y antes de la racha. Tercero, «Cargar otro», secundario y con tanteador vacío, para quien carga y nunca al abrir el aviso de un resultado. El resto queda igual, incluidos debut, rachas, «Se viene revancha.», partido ajeno, alta atrasada, compartir y acceso al cruce.

**Muestra reproducible.** Cinco partidos anteriores, en orden, con ganadores a la izquierda. Tomi–Bruno contra Fran–Mati dos veces, Tomi–Fran contra Bruno–Mati, Bruno–Mati contra Tomi–Fran y Fran–Mati contra Tomi–Bruno. Todos 6-4 y 6-3 salvo el tercero, 6-4, 4-6 y 7-5. Tomi y Bruno llegan 3/5, Bruno arriba por sets (7/11 contra 6/11). Con Fran, Tomi gana y queda único primero con 4/6. En la alternativa ganan Bruno y Tomi y nadie cambia de puesto. Ranking desde 5, dupla destacada desde 3, veredicto entre rivales desde 5. Empate total comparte puesto.

## Una invitación que sobrevive a la instalación

Mensaje de WhatsApp, con enlace propuesto en la web existente y código ficticio.

> Sumate a Los del Martes en PUNTO.<br>
> https://geroram-gif.github.io/PUNTO/invitacion.html#code=ABCD1234EF567890<br>
> Si todavía no tenés la app, instalala y volvé a tocar el link.<br>
> Código para «Tengo una invitación»<br>
> ABCD-1234-EF56-7890

La página lee el código del fragmento, sin consultar ni publicar datos del grupo. «Tu grupo te espera.» «Instalá la app y volvé a este link. Tocá “Abrir en PUNTO.” para pedir unirte.» **Descargar en App Store → URL PENDIENTE.** «Abrir en PUNTO.» usa `punto://join?code=…`. «Copiar código» → «Código copiado.» Si falla, texto seleccionable. El enlace original retiene el código. La instalación no lo transfiere automáticamente. Hoy un link recibido sin sesión se pierde, porque el ingreso, el perfil y la intro reemplazan la navegación. Guardar el código en el teléfono, retomarlo al terminar esos pasos y borrarlo al pedir unirse o al descartarlo. `extractInviteCode` tiene que aceptar `#code=`. Después, vista previa, «Pedir unirme» y aprobación del admin. Código renovado o inválido, «Pedí un link nuevo al grupo».

## Medidas y movimiento

393 × 852 pt, márgenes 20, áreas seguras reales, pie fijo y contenido desplazable. Sora 800 de 26–34, Inter 500/700 de 15–17 y metadatos de 13. Solo tema PUNTO. Radios 20/26. Acciones ≥44 × 44, atajos 52 y guardar 54. Navy sobre coral, lilac, lime o crema, contraste mínimo 5,73:1. Nombres completos en varias líneas, sin elipsis. Con texto grande, apilar controles y reacomodar el tanteador. VoiceOver anuncia pareja, set, tantos y estado, enfoca título o primer error y vuelve al disparador al cerrar una hoja.

Selección inmediata, siguiente columna resaltada y cifra con resorte (15, 440, 0,58). Hoja 280 ms. Tras confirmación, póster desde 88% y +28 pt, marcador a 110 ms, consecuencia a 350 ms y corona a 420 ms. Un pulso de éxito por alta. Con Reducir movimiento, todo en posición final desde el primer cuadro, sin pulsos propios ni esperas. La maqueta incluye un control de prueba y respeta el sistema.

