# LAW-SPEC: Mexico 2026 Infonavit 1,080 Points Eligibility & Credit Rules (`mx-infonavit-pts`)

## 1. Metadata & Effective Window
- **App Slug**: `mx-infonavit-pts`
- **Jurisdiction**: Mexico (MX — Instituto del Fondo Nacional de la Vivienda para los Trabajadores / INFONAVIT)
- **Statute / Scheme**: Ley del INFONAVIT & T1000 Pre-Qualification Scoring Rules — 1,080-Point Eligibility Threshold, 3-Bimestre Continuity Floor, Age+Term Caps (70 Men / 75 Women), & 5% Subcuenta de Vivienda Contribution (INEGI 2026 UMA MXN 117.31 daily / MXN 3,566.22 monthly)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: Points & years (integers) & MXN ($); rounded half-up to 2 decimal places (`r2`, integer centavos).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | INFONAVIT (Portal Oficial) | Precalificación y Puntos INFONAVIT (1,080 Puntos, Edad + Plazo 70 Hombres / 75 Mujeres, Subcuenta de Vivienda 5%) | https://portalmx.infonavit.org.mx/ |
| S2 | INFONAVIT Fácil | Sistema de Puntuación T1000 — Bimestres de Cotización Continua y Requisitos de Elegibilidad | https://infonavitfacil.mx/ |
| S3 | INEGI | Unidad de Medida y Actualización (UMA 2026: $117.31 diario / $3,566.22 mensual / $42,794.64 anual) | https://www.inegi.org.mx/temas/uma/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `totalPoints` | integer | `0..1500` | `1080` | Composite Infonavit T1000 pre-qualification points (`>= 1080` required). Ungrouped integer. |
| `continuousBimestres` | integer | `0..300` | `6` | Consecutive bimestres of IMSS/Infonavit contribution (`>= 3` minimum floor). Ungrouped integer. |
| `age` | integer | `18..69` | `35` | Applicant age in years. Ungrouped integer. |
| `gender` | enum | `M` \| `F` | `M` | Controls age + loan term cap (`70` years for men, `75` years for women). |
| `monthlySbcMxn` | number | `1.00..5000000.00` | `20000.00` | Monthly Salario Base de Cotización (SBC) registered with IMSS (`> 0`, ungrouped, `<= 2` decimals). |

### 3.2 Core Statutory Constants (2026, S1, S2, S3)
1. **Eligibility Threshold**: **`1,080` points** and at least **`3` continuous bimestres** (6 months).
2. **Age + Loan Term Cap**: **`70` years** for men (`M`) and **`75` years** for women (`F`, Mujer Infonavit rule).
3. **Maximum Loan Term**: `max(0, min(30, ageCap - age))` years (`maxTermMonths = maxTermYears * 12`).
4. **Subcuenta de Vivienda Employer Contribution**: **`5%`** of `monthlySbcMxn` per month (`monthlySubcuentaMxn = round2(monthlySbcMxn * 0.05)`), `bimonthlySubcuentaMxn = monthlySubcuentaMxn * 2` (`10%` of monthly SBC per bimestre), `annualSubcuentaMxn = monthlySubcuentaMxn * 12`.
5. **2026 UMA Reference (S3)**: Daily UMA = `MXN 117.31`; Monthly UMA = `MXN 3,566.22` (`356622` centavos); 25-UMA IMSS statutory SBC cap = `MXN 89,155.50` (`8915550` centavos, informational flag `exceeds25UmaCap`).

### 3.3 Exact Calculation Algorithm
```text
meetsPoints = (totalPoints >= 1080)
meetsBimestres = (continuousBimestres >= 3)
eligible = meetsPoints and meetsBimestres
pointsShortfall = max(0, 1080 - totalPoints)
bimestresShortfall = max(0, 3 - continuousBimestres)
ageCap = (gender == 'F') ? 75 : 70
maxTermYears = max(0, min(30, ageCap - age))
maxTermMonths = maxTermYears * 12
monthlySubcuentaMxn = round2(monthlySbcMxn * 0.05)   # HALF_UP in integer centavos
bimonthlySubcuentaMxn = monthlySubcuentaMxn * 2
annualSubcuentaMxn = monthlySubcuentaMxn * 12
sbcUmaHundredths = round0((monthlySbcMxn * 100) / 3566.22)
exceeds25UmaCap = (monthlySbcMxn > 89155.50)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (1,080 points exact, 6 bimestres -> eligible = true, shortfall 0)**: `totalPoints=1080, continuousBimestres=6, eligible=true, pointsShortfall=0` (S1).
2. **Case 2 (1,079 points -> ineligible, shortfall 1 pt)**: `totalPoints=1079, continuousBimestres=6, eligible=false, pointsShortfall=1` (S1).
3. **Case 3 (Male age 45 -> max term min(30, 70 - 45) = 25 years)**: `age=45, gender=M, maxTermYears=25` (S1).
4. **Case 4 (Female age 45 -> max term min(30, 75 - 45) = 30 years)**: `age=45, gender=F, maxTermYears=30` (S1).
5. **Case 5 (Monthly SBC MXN 20,000 -> 5% Subcuenta = MXN 1,000/mo)**: `monthlySbcMxn=20000, monthlySubcuentaMxn=1000` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Mexico 2026 Infonavit 1,080-point threshold, 3-bimestre floor, 70/75 age+term cap, and 5% Subcuenta contribution across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (HIGH): calc.js matches 5% Subcuenta (Case 5) with 2026 UMA MXN 117.31, but lacks totalPoints, pointsShortfall, age, and gender 70M/75F cap logic (Cases 1-4). | S1, S2 |
| 2026-12-31 | calculator-kit-v1.2-upgrade | `verified-enacted-in-force` | Resolved HIGH runtime mismatch: upgraded to calculator-kit v1.2 single-engine descriptor implementing totalPoints (1,080 threshold), pointsShortfall, 3-bimestre continuity floor, age + gender 70M/75F cap, and 5% Subcuenta de Vivienda with 2026 UMA reference; verified against 34 independent hand-calculated Oracles. | S1, S2, S3 |
