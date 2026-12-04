# Corrección de bloqueos de coordinación

## Alcance

Corrección autorizada tras la evaluación del 4 de diciembre de 2026.
Sin llamadas de IA de pago, publicaciones, nuevos proveedores ni cambios de
interfaz, cuotas, corpus, memoria persistente o prioridades de seguridad.
No se ha gastado el remanente de la evaluación.

## Procedencia temporal

El contrato de observación sigue distinguiendo el mensaje actual del historial.
No se permite acreditar un resultado actual con una cita antigua.

Cuando una cita no está en el mensaje actual, pero sí literalmente en un
turno autorizado del usuario que ya está dentro del contexto, se descarta la
observación correspondiente: resultado desconocido, petición no especificada
o corrección vacía. No se promueve la cita antigua al mensaje actual.
El historial original sigue disponible para la revisión semántica.

Un vínculo explícito sin resultado solo puede convertirse en incierto si
existe una propuesta literal del asistente en el contexto. No se inventa un
intento, resultado ni referente.

La recuperación se marca expresamente y obliga al revisor existente a devolver
una respuesta revisada con reconocimiento de incertidumbre. No basta un
«accept» o «supported». Si la revisión falta, está truncada, es inválida o no
cumple el contrato, se conserva el aviso automático sin consumo de pregunta.

Citas inventadas, fuentes ausentes o del rol equivocado, observaciones con
estructura inválida, errores del proceso Python y concurrencia excesiva
siguen produciendo bloqueo. No se añadió una tercera llamada ni un reintento.
El proceso Python mantiene su contrato estricto y sus prioridades originales.

## Formato del texto final

Para comprobar que una afirmación aparece en el texto final, se permite
ignorar únicamente delimitadores de negrita `**` emparejados en una misma
línea. No se eliminan palabras, negaciones, enlaces ni signos sin pareja.
Código, escapes, HTML y líneas con enlaces no pasan por esta normalización.

Esta tolerancia no se aplica a citas de las fuentes: sus textos, autores,
identificadores y direcciones permitidas conservan la comprobación anterior.
La coincidencia de texto no sustituye la revisión del significado.

## Verificación y límites

Las seis extracciones registradas se convirtieron en regresiones de desarrollo.
Se comprueba su paso por Python real y un revisor simulado: la respuesta solo
se entrega cuando la revisión obligatoria cumple el contrato. Se comprueba
también el rechazo de una aceptación directa o una revisión sin el marcador
requerido y se conservan los límites de llamadas y tokens.

La regresión del séptimo bloqueo comprueba la discrepancia de negritas y
mantiene rechazos de texto distinto, citas de fuente alteradas, negaciones
cambiadas, código y enlaces.

Esto acredita reparación del circuito bajo entradas controladas, no que los
siete casos hayan sido completados de nuevo por una IA real. No se ha medido
una nueva tasa de éxito conversacional ni una mejora clínica. El revisor aún
puede bloquear legítimamente una respuesta y conserva sus límites de salida.
