# SAFP-NS — Invitar colegas: contrato backend y auditoría de roles (16 Dic 2026, sin desplegar)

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
    discount: {active, percent, months, validUntil} | null,
    stats: {invited, redeemed} | null }
- shareUrl: https://zejizon1.github.io/vademecum-ns/?ref=<code> (código opaco,
  estable por cuenta+producto; el cliente ya captura ?ref=, lo guarda como
  pendingReferral y lo manda como referralCode en registerVademecumAccount;
  zod no estricto: si el campo aún no existe, el registro no se rompe).
- Config SOLO del dueño en su panel, por producto: activo, porcentaje,
  meses (3 o 6), vigencia (validUntil). Si no está activo/configurado, el
  cliente no promete descuento (fallback «muy pronto» o invitación simple).
- Anti-abuso en servidor: no auto-referido (mismo correo/teléfono/cuenta),
  una redención por cuenta/correo/teléfono, solo producto correcto, solo
  primeros N pagos, no acumular con códigos de descuento, atribución del
  invitante y trazabilidad visible en Accesos (quién invitó a quién, estado,
  descuento aplicado/restante).

## Mercado Pago (evidencia)
MP no tiene «descuento por N meses» nativo en preapproval, pero SÍ permite
modificar el monto de una suscripción existente con
PUT /preapproval/{id} {auto_recurring:{transaction_amount, currency_id}}
(docs MP «Gestión de suscripciones» / «Actualizar suscripción»). El backend ya
usa ese mecanismo: nace la suscripción al monto descontado, cuenta pagos con
descuento (discountPaymentsLeft) y al agotarse restaura el precio completo con
PUT. El referido debe reutilizarlo, respetando el piso de $10 MXN (SAFP-NS
$49: máx. ~75% de descuento). No prometer en UI hasta que el dueño active la
config y el mecanismo esté probado con pago real.
