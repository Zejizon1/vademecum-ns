# Auditoría de vías y presentaciones — SAFP-NS

Fecha: 16 de diciembre de 2026. Base: v52 local integrada (`2cc519e`).
Estado: prueba local, **sin publicar**.

## Alcance auditado

- 75 medicamentos en `DRUGS`, con `USO`, `REF` y `GG5` en correspondencia 1:1.
- 159 indicaciones originales.
- La consulta genera 214 filas por vía: IV bolo 109, IV infusión 35,
  IM 27, VO 24, nebulizada 6, MDI 2, sublingual 2, intranasal 2, SC 5,
  rectal 1 y bucal 1. De ellas, 22 admiten IO según la tabla.
- Cada fila combinada se duplica en su grupo de vía; cuando la dosis o el
  máximo cambia por vía, la fila se parte con el texto ya registrado.

## Regla aplicada

- Consultar un medicamento: grupos separados por vía, con presentación,
  grupo etario, dosis grande, indicación, intervalo/máximo/velocidad y nota.
- Calculadora bolo: solo indicaciones IV/IO bolo.
- Calculadora infusión: solo indicaciones IV/IO infusión.
- IM, VO, nebulizada, MDI, sublingual, intranasal, SC, rectal y bucal no
  entran a bolo ni infusión; sí aparecen en consulta.
- El selector de presentación de la calculadora IV ya no ofrece tabletas,
  cápsulas ni nebulizaciones.

## Ketorolaco

- Ampolleta 30 mg/1 mL y 60 mg/2 mL: IV bolo lento e IM, en grupos separados.
- Tabletas 10 mg: VO solo como continuación después de IV/IM.
  - 17–64 años: 20 mg VO una vez, luego 10 mg c/4–6 h, máx. 40 mg/día.
  - ≥65 años, <50 kg o daño renal: 10 mg VO una vez, luego 10 mg c/4–6 h,
    máx. 40 mg/día.
  - Total combinado IV/IM + VO: máximo 5 días.
- Nunca aparece en infusión.
- Fuente oral: DailyMed,
  https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=57ea681c-392e-4f41-a374-91ed20473161&audience=consumer

## Presentación por verificar

No se presentan como hecho; en pantalla llevan la marca «por verificar»:

- Bromuro de ipratropio MDI.
- Dexametasona VO.
- Diazepam rectal.
- Metamizol VO.
- Midazolam intranasal y bucal (dispositivo/presentación específica).
- Naloxona intranasal (dispositivo).
- Nitroglicerina sublingual (tableta o aerosol).
- Pantoprazol VO.
- Paracetamol VO.
- Salbutamol MDI (mcg por disparo no registrado).
- Sotalol VO (retirado del algoritmo, sin dosis).
- Terlipresina: concentración tras diluyente.
- Vecuronio: concentración tras reconstitución.

## Dosis o vía mencionada sin dosis separada

No se creó dosis nueva para:

- Diazepam VO: hay tabletas 5 y 10 mg en presentaciones, pero la tabla no
  registra dosis oral.
- Ergonovina IV: la nota dice evitarla de rutina.
- Metilergonovina IV en hemorragia grave: la nota no repite la dosis; queda
  solo IM hasta confirmación de Jonathan/fuente.
- Metilprednisolona VO: «preferente si puede tragar», sin dosis oral separada.
- Salbutamol IV en asma grave refractaria: sin dosis registrada.
- Terlipresina en perfusión: mencionada en monografía, sin dosis en la tabla.
- Indometacina y sotalol: sin dosis corroborada/retirado.

## Inferencias que conviene confirmar

- Difenhidramina adulta: clasificada IV bolo/IM por ampolleta y monografía
  parenteral; la fila adulta no explicita la vía.
- Paracetamol pediátrico: clasificado IV/VO por la ficha de referencia; la
  nota de la indicación no explicita la vía.
- Dexametasona en asma pediátrica: VO/IM/IV según ficha de referencia.
- Cargas IV lentas (fenitoína, pralidoxima adulta, procainamida pediátrica,
  milrinona, dexmedetomidina, sulfato de magnesio, gluconato, ketamina,
  propranolol y amiodarona pediátrica con pulso) conservan la clasificación
  de la calculadora v52 como bolo lento/carga cuando no son mantenimiento;
  la velocidad queda visible en la dosis. Si Jonathan prefiere que toda
  carga de más de 10–15 min viva en infusión, es un cambio de criterio único
  a aplicar en consulta y calculadora a la vez.

## Ambigüedades de presentación detectadas

- Glucagón: vial 1 mg para dosis de 5–10 mg; volumen de reconstitución no
  declarado.
- Epinefrina: presentación 1 mg/mL, pero notas pediátricas/neonatales hablan
  de dilución 0.1 mg/mL; el mL calculado y el mL/kg de la nota no coinciden
  sin declarar la dilución.
- Glucosa: el selector ofrece D10/D25/D50 en todas las filas; D50 no tiene
  dosis en ninguna fila y D25 solo aparece en nota pediátrica.
- Ondansetrón: tableta 8 mg frente a dosis VO de 4 mg en adulto y 2/4/8 mg
  en pediátrico; fraccionar no está escrito.
- Atorvastatina e ibuprofeno agrupan varias concentraciones en una cadena.
- Aspirina: tabletas 100 mg frente a rango 325–1000 mg.

## Pruebas locales

- Sintaxis de los 7 scripts: correcta.
- Buscador «ketorolaco tableta»: solo Ketorolaco.
- Filtro VO: 19 medicamentos. Filtro IV infusión: 25, sin ketorolaco y con
  amiodarona.
- Calculadora infusión: ácido valproico, adenosina y ketorolaco no aparecen.
- Calculadora bolo: norepinefrina, salbutamol y aspirina no aparecen;
  epinefrina solo entra por push-dose IV, no por anafilaxia IM.
- Presentaciones en calculadora IV: ketorolaco, tramadol, ondansetrón y
  diazepam ya no ofrecen tabletas/cápsulas.
- Midazolam pediátrico en bolo IV/IO: 0.1 mg/kg, máximo 5 mg (no usa la
  dosis IM/IN de 0.2 mg/kg).
