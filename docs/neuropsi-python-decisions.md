# Primer ciclo de decisiones conversacionales de NEUROPSI

## Propósito y límites

Python coordina decisiones del ciclo **propuesta → intento → resultado → siguiente
acción**. No diagnostica, no calcula una puntuación psicológica y no infiere por
palabras clave lo que siente la persona. Tampoco añade memoria entre
conversaciones, perfiles persistentes ni seguimiento obligatorio.

Es una primera política acotada, no un estado psicológico completo ni una prueba
de eficacia clínica.

## Posición en el flujo real

1. El servidor prepara el mismo contexto autorizado y limitado que ya utilizaba.
2. La primera llamada de IA produce un borrador y una observación estructurada:
   resultado declarado, petición explícita, corrección y posible propuesta
   referida. Son etiquetas con citas, **no razonamiento privado**.
3. El proceso Python valida estructura y anclaje literal, aplica prioridades y
   devuelve una acción con restricciones.
4. La revisión de respaldo existente recibe también el plan. Debe comprobar
   semánticamente la extracción y el vínculo con la propuesta, y corregir el
   borrador cuando corresponda.
5. Solo se entrega texto revisado. El plan no sale al cliente ni se guarda.

La planificación ocurre después del borrador y antes de la respuesta final para
reutilizar las dos llamadas existentes. No se presenta como un análisis
independiente de otra IA ni como verificación externa.

La vía urgente mantiene su prioridad: no espera al proceso Python ni a la
segunda llamada. Se conserva la evaluación de seguridad sobre el historial
original, aunque el contexto enviado al modelo esté limitado.

## Estados y acciones

| Observación provisional actual | Orientación de la política |
| --- | --- |
| Corrección de una interpretación | Incorporar la corrección sin defender la interpretación anterior. |
| Empeoramiento comunicado | No insistir en la actividad mencionada; revisar seguridad y apoyo humano de forma proporcionada. |
| Petición explícita de escucha | Escuchar sin imponer un ejercicio. |
| Petición explícita de explicación | Explicar, sin convertirla en una evaluación personal. |
| Rechazo de una propuesta | Respetar el rechazo. |
| Propuesta aún no probada | No llamarla fracaso; situar el intento solo si hace falta. |
| Resultado con referente incierto | No adjudicarlo a una propuesta inventada; aclarar solo si cambia la respuesta. |
| Beneficio parcial | Conservar únicamente la parte que la persona dice que ayudó. |
| Sin beneficio | Cambiar de enfoque si la persona quiere continuar. |
| Beneficio comunicado | Reconocerlo sin declarar resuelto el problema. |
| Petición práctica sin resultado previo | Ofrecer un paso opcional y proporcionado. |
| Información insuficiente | Mantener una respuesta abierta y reconocer incertidumbre. |

Las restricciones se acumulan: una corrección no cancela una petición de escucha;
una explicación no autoriza repetir algo rechazado. No son apartados que deban
mostrarse ni un cuestionario obligatorio. La petición actual tiene prioridad
sobre un plan antiguo.

## Procedencia e incertidumbre

- `reportQuote`, `requestQuote` y `correctionQuote` deben proceder literalmente
  del mensaje actual del usuario.
- `proposalQuote` solo puede anclarse en una intervención del asistente que esté
  presente en el contexto autorizado.
- Si varias intervenciones contienen la propuesta citada, el vínculo es incierto.
- Una propuesta no demuestra aceptación; aceptación no demuestra intento;
  intento no demuestra resultado.
- Una cita literal puede estar negada, atribuida a un tercero, formulada como
  pregunta o ser semánticamente insuficiente. Python no sabe resolverlo por sí
  solo. Por eso el plan siempre exige revisión semántica.
- El revisor debe confirmar el respaldo del plan o reescribir la respuesta
  reconociendo la incertidumbre. Una confirmación del mismo modelo no es
  validación independiente.

## Fallos y protección de datos

- Proceso Python por solicitud, biblioteca estándar, sin servidor adicional.
- No recibe credenciales, perfil, conexión a base de datos ni argumentos
  ejecutables del usuario; recibe el mensaje actual y las intervenciones del
  asistente ya autorizadas, junto con la extracción.
- Entrada limitada a 40.000 bytes y salida a 8.192 bytes.
- Máximo de ocho procesos simultáneos y un segundo de espera.
- Sin `shell`, archivos temporales de conversaciones, caché personal ni
  registros de las citas.
- Un fallo, saturación, extracción ausente o cita inválida bloquea la entrega
  del borrador. Se usa el aviso automático existente de comprobación fallida,
  sin consumir una pregunta del usuario.
- No hay una vuelta silenciosa al borrador sin comprobar.
- No se añaden llamadas de IA por turno; el contrato estructurado y la revisión
  consumen tokens dentro de los mismos límites y presupuestos. No se promete
  coste o latencia idénticos.

## Ejecución y comprobación

El proyecto ya dispone de Python 3.11. No requiere paquetes Python nuevos.
La compilación copia el motor a `dist/neuropsi/decision_engine.py`; el servidor
compilado usa esa copia en producción.

Pruebas sin proveedores ni base de datos:

```sh
python3 -B scripts/test_neuropsi_decisions.py
npx tsx scripts/test-chat-conversation-decision.ts
npx tsx scripts/test-chat-conversation-wiring.ts
npx tsx scripts/test-chat-grounding.ts
npx tsx scripts/test-chat-grounding-integration.ts
npm run build
```

Las pruebas del proveedor simulan extracción y revisión: verifican el proceso
real Python, prioridades, transmisión, errores, aislamiento, modalidades y
preservación de la vía urgente. **No demuestran la calidad semántica de las
respuestas del modelo.**

La evaluación real se realiza aparte, con casos ficticios, criterios previos y
autorización específica de gasto. Conviene evaluar especialmente etiquetas
incorrectas pero literalmente ancladas, referencias ambiguas, peticiones
simultáneas, negaciones, terceras personas y estabilidad del JSON en modo breve.

### Primera comprobación real

Se autorizaron hasta 3 USD para casos ficticios. El primer intento del caso
«aceptado no significa probado», en modo breve, agotó el límite de salida de la
revisión: el borrador se bloqueó y no se consumió una pregunta del cliente.
Se compactó el contrato de revisión y se eliminaron campos de planificación
redundantes de su entrada, sin aumentar límites ni quitar la comprobación.

Un segundo intento del mismo caso completó el flujo. La respuesta no afirmó
que la persona hubiera probado la propuesta ni que esta hubiera fracasado,
pero añadió una hipótesis corporal innecesaria y no demuestra una continuidad
óptima con la propuesta pendiente. Es evidencia limitada de funcionamiento del
contrato, no una validación del método ni superioridad conversacional.

Los dos intentos tenían un máximo conservador conjunto inferior a 2,03 USD
(no es facturación real). No se ejecutó el segundo caso distinto para conservar
el margen autorizado. El informe conserva el fallo inicial; no se descarta para
presentar únicamente el intento exitoso.
