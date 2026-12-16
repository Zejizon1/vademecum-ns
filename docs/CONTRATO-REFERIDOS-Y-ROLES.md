# SAFP-NS — Invitar colegas: contrato backend y auditoría de roles (16 Dic 2026, sin desplegar)

## Decisión de Jonathan (16 Dic 2026): referido 30% × 3 meses
- Configuración INICIAL del programa de referidos, igual en NutriSong+ y en
  SAFP-NS: **30% de descuento durante las primeras 3 mensualidades** del
  invitado que entra con el link personal de un colega.
- Editable y pausable SOLO por el dueño, desde su panel, por producto
  (porcentaje, meses, vigencia y activo/pausado). Ningún usuario normal
  puede ver ni tocar esa configuración; en SAFP-NS no existe UI de dueño.
- Ejemplo SAFP-NS con el precio regular actual: $49.00 → **$34.30 MXN/mes**
  en las primeras 3 mensualidades; de la 4ª en adelante, el precio regular
  vigente en ese momento ($49 si no cambia). En NutriSong+ aplica el mismo
  30% × 3 sobre la mensualidad del plan que contrate el invitado.
- **No acumulable**: el referido NO se suma al precio fundador de SAFP-NS
  ($39) ni a códigos u otros descuentos, salvo que Jonathan defina una regla
  explícita futura y el servidor la implemente. Si un invitado tuviera
  precio fundador, el servidor no debe aplicar ambos; la precedencia entre
  fundador y referido queda por definir por el dueño antes de activar, y
  mientras tanto el cliente solo dice «no se acumula», sin prometer cuál gana.
- El cliente SAFP-NS no promete nada por su cuenta: anuncia el 30%/3 meses
  (y el ejemplo $49.00 → $34.30) SOLO si el backend confirma el programa
  activo con esos valores y precios. Si el backend aún no está desplegado,
  el programa está pausado o la vigencia venció, el cliente muestra el
  fallback honesto («muy pronto» o invitación simple) sin promesa de cobro.
- Pausar detiene las nuevas promesas/redenciones que ve el cliente
  (`enabled`/`discount.active` en falso). El efecto de una pausa o edición
  sobre descuentos ya otorgados lo define el servidor; el cliente ni los
  promete ni los revoca por su cuenta.

## Qué ve hoy cada rol en SAFP-NS (v50, auditado en código)
- Usuario normal y dueño ven EL MISMO extracto sencillo: Calculadora, ACLS, SRI,
  Registros, Fichas + Perfil (datos propios, Mi membresía propia, cerrar sesión).
  En SAFP-NS no existe UI de dueño: cero Página, cero Accesos, cero datos de
  otros, cero NutriSong+ (solo se menciona que el código RC lo genera Jonathan
  desde su panel). No hay bandera de rol en el cliente.
- Acciones API que el cliente SAFP-NS puede llamar (todas con licencia propia o
  públicas de registro): getPublicTrialConfig, register/loginVademecumAccount,
  confirmEmail/resendEmailConfirmation, activate/validateVademecumLicense,
  redeemVademecumRecoveryCode, getMyMembership, createVademecumSubscription,
  checkVademecumDiscount, cancelMyVademecumMembership,
  get/updateMyVademecumProfile, request/confirmMyVademecumEmailChange.
  Ninguna acción de dueño/Accesos/Página se invoca desde SAFP-NS; la seguridad
  real vive en el servidor (dispatch: PUBLIC_ACTIONS con licencia como
  credencial, MASTER_ONLY_ACTIONS y guardia de sesión/propiedad por entidad).
- Fugas encontradas: ninguna de UI/permisos en el cliente SAFP-NS. Riesgo a
  vigilar en backend (otro agente): que una sesión SAFP-NS no pueda llamar
  acciones NutriSong+ de datos ajenos ni de dueño, y viceversa; y que
  getMyVademecumReferral solo devuelva datos del propio invitante.

## Contrato que espera este cliente (backend NutriSong+, rama del otro agente)
Acción pública con licencia como credencial (como getMyVademecumProfile),
agregar a PUBLIC_ACTIONS:
  getMyVademecumReferral {license, deviceId} ->
  { ok, enabled, shareUrl, code,
    discount: {active, percent, months, validUntil,
               basePrice, discountedPrice, currency,
               stackable: false} | null,
    stats: {invited, redeemed} | null }
- Con la config inicial el servidor respondería percent: 30, months: 3 y,
  en SAFP-NS, basePrice: 49, discountedPrice: 34.30, currency: "MXN". El
  cliente valida que discountedPrice cuadre con percent antes de mostrar
  el ejemplo; si el dueño edita porcentaje/meses/precios, el cliente
  refleja lo que responda el servidor, sin valores fijos en la app.
- `enabled: false` (programa pausado por el dueño) o `discount.active:
  false` ⇒ el cliente no anuncia descuento. `stackable` debe venir en
  falso; si viniera en verdadero sin regla explícita del dueño, el cliente
  tampoco promete (defensa en profundidad; la regla real vive en servidor).
- shareUrl: https://zejizon1.github.io/vademecum-ns/?ref=<code> (código opaco,
  estable por cuenta+producto; el cliente ya captura ?ref=, lo guarda como
  pendingReferral y lo manda como referralCode en registerVademecumAccount;
  zod no estricto: si el campo aún no existe, el registro no se rompe).
- Config SOLO del dueño en su panel, por producto: activo/pausado,
  porcentaje, meses y vigencia (validUntil); inicial 30% × 3 meses en
  NutriSong+ y SAFP-NS. Si no está activo/configurado, el cliente no
  promete descuento (fallback «muy pronto» o invitación simple).
- Anti-abuso en servidor: no auto-referido (mismo correo/teléfono/cuenta),
  una redención por cuenta/correo/teléfono, solo producto correcto, solo
  primeros N pagos (3 con la config inicial), no acumular con precio
  fundador ($39 en SAFP-NS) ni con códigos de descuento salvo regla
  explícita futura del dueño, atribución del
  invitante y trazabilidad visible en Accesos (quién invitó a quién, estado,
  descuento aplicado/restante).

## Mercado Pago (evidencia)
MP no tiene «descuento por N meses» nativo en preapproval, pero SÍ permite
modificar el monto de una suscripción existente con
PUT /preapproval/{id} {auto_recurring:{transaction_amount, currency_id}}
(docs MP «Gestión de suscripciones» / «Actualizar suscripción»). El backend ya
usa ese mecanismo: nace la suscripción al monto descontado, cuenta pagos con
descuento (discountPaymentsLeft) y al agotarse restaura el precio completo con
PUT. El referido debe reutilizarlo: nace a $34.30 (30% sobre $49), cuenta 3
pagos con descuento y al 4º restaura el precio regular vigente, respetando
el piso de $10 MXN (SAFP-NS $49: máx. ~75% de descuento; $34.30 lo cumple).
No prometer en UI hasta que el dueño active la config y el mecanismo esté
probado con pago real; mientras el backend no esté desplegado, el cliente
queda en fallback honesto sin promesa de cobro.
