---
name: Replit como proveedor del chat escrito
description: El usuario prefiere pagar a Replit para el chat, sin OpenAI directo; mantener presupuesto y voz separados.
---

El usuario prefiere pagar a Replit para el chat escrito de NUXA, sin activar
OpenAI directo si Replit funciona bien. Ya no es una solución temporal.

**Why:** El usuario dijo: «si replit funciona bien como ai no hace falta gastar
en openai, prefiero pagar a replit».

**How to apply:** Mantener el modelo y los 20 USD mensuales globales de Replit.
No reactivar OpenAI directo ni el sistema dual sin una nueva petición del
usuario. La voz queda fuera de esta decisión. No borrar reservas inciertas.

## Compatibilidad del servicio de lectura

No asumir que un proveedor que acepta el chat admite también la generación
de voz. Comprobar la compatibilidad específica antes de reutilizarlo.

**Why:** El 1 de diciembre de 2026 los registros del servicio publicado
mostraban que el intermediario rechazaba la ruta de generación de voz como
no compatible, aunque el chat escrito respondía.

**How to apply:** Separar las comprobaciones de chat y audio. La compilación y
las pruebas con audio simulado no demuestran que se oiga en un dispositivo
real ni que el proveedor tenga facturación disponible.

## Preferencia anterior, sustituida por Replit como único proveedor del chat

La preferencia anterior del usuario era un sistema dual: OpenAI primero
si hay saldo utilizable de API, y Replit como respaldo si no hay saldo, siempre
dentro de un consumo de tokens controlado. La voz queda fuera del cambio.

**Why:** El usuario quiere aprovechar el saldo de OpenAI y reservar Replit para
cuando no haya saldo. Era la propuesta anterior; la nueva preferencia por
Replit únicamente la sustituye. No autoriza cambiar el modelo ni la voz.

**How to apply:** Distinguir saldo de la API de suscripción a ChatGPT, cuya
facturación es independiente. El respaldo no debe activarse por cualquier HTTP 429, timeout
o fallo de red: podrían ser límites de velocidad o solicitudes ya cobradas.
No llamar a ambos proveedores en paralelo. Comprobar una generación real y
el pagador antes de declarar el sistema operativo.

## Control de costes que sigue vigente

Controlar el coste de NUXA por tokens de entrada y salida, no solo por mensajes
o por el pagador. Centralizar el cobro en Replit no autoriza consumo ilimitado.

**Why:** El usuario insiste en tener en cuenta los tokens porque, sin ese
control, el gasto podría ser «ruinoso».

**How to apply:** Antes de poner en servicio la nueva conexión, acordar un
presupuesto y comprobar límites de contexto, salida y consumo. Contabilizar
prompt, historial y evidencia en la entrada; no confundir caché documental con
ahorro garantizado de tokens del modelo. Preservar seguridad y bibliografía
pertinente al reducir contexto.

El usuario confirmó **OpenAI aparte y Replit hasta 20 USD mensuales adicionales**
como respaldo del chat escrito. El límite de 20 USD es exclusivo de Replit,
global para todos los clientes; no compartido entre ambos ni por cliente.
Excluye suscripción a Replit y voz. No aumentarlo sin nueva autorización.
Los 20 euros que mencionó eran una referencia al volumen de tokens, no una
afirmación de saldo ni un presupuesto autorizado para OpenAI.

Para el sistema dual anterior, el usuario autorizó **25 USD mensuales para la API de OpenAI**, independientes
de los **20 USD mensuales del respaldo Replit**. El máximo conjunto del chat
es 45 USD, no 45 por proveedor o por cliente. No incluye voz ni otras funciones.
Este presupuesto histórico no autoriza reactivar OpenAI directo: con la nueva
preferencia solo se usa el límite de 20 USD mensuales de Replit para el chat.

**Why:** El usuario eligió explícitamente «OpenAI aparte; Replit hasta 20 USD
adicionales», aclaró que los 20 euros eran una referencia de tokens, y autorizó
25 USD cuando se le preguntó por el máximo independiente de OpenAI.

**How to apply:** Separar la contabilidad de cada proveedor. Permitir respaldo
cuando OpenAI rechaza inequívocamente la facturación o no puede cubrir la
petición dentro de sus 25 USD autorizados. Un fallo de contabilidad/pricing no
es agotamiento normal: detener ambos para revisión, incluso tras cambio de mes.
El nuevo mes no corrige una discrepancia de precio o proveedor.
Aplicar reserva duradera
antes de las peticiones; un fallo de
red no prueba ausencia de cargo. No liberar reservas inciertas por caducidad
o reinicio. Distinguir contabilidad conservadora local de factura real y del
presupuesto global de la cuenta Replit. Las respuestas estáticas por bloqueo
no deben consumir preguntas pagadas del cliente.

Replit AI Integrations y el catálogo de conectores OAuth no son la misma
superficie. Que OpenAI no aparezca en la búsqueda de conectores no demuestra
que la facturación gestionada por Replit no exista.

**Why:** La documentación oficial confirma credenciales gestionadas y cargos
a créditos Replit, pero el catálogo normal no ofrecía su activación en esta
sesión.

**How to apply:** Utilizar el flujo de autorización de AI Integrations cuando
esté disponible; no inventar identificadores de conectores ni pedir al usuario
una clave gestionada por Replit. No afirmar que está activa hasta verificar
la configuración y una respuesta real.
