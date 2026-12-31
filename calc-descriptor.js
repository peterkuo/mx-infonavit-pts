'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "mx-infonavit-pts",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "MX",
    "jurisdiction": "Mexico — INFONAVIT & INEGI (UMA 2026)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "INFONAVIT & INEGI (UMA 2026)",
    "officialUrl": "https://portalmx.infonavit.org.mx/",
    "checkedAt": "2026-12-31",
    "timeZone": "America/Mexico_City",
    "sources": [
      "INFONAVIT (Portal Oficial) — Precalificación y Puntos INFONAVIT: 1,080 puntos mínimos, edad + plazo 70 años hombres / 75 años mujeres (Mujer Infonavit), aportación patronal 5% a la Subcuenta de Vivienda.",
      "INFONAVIT Fácil — Sistema de Puntuación T1000: mínimo 3 bimestres de cotización continua.",
      "INEGI — Unidad de Medida y Actualización (UMA 2026): $117.31 diario, $3,566.22 mensual, $42,794.64 anual; tope salarial IMSS de 25 UMAs ($89,155.50/mes)."
    ],
    "exclusions": [
      "Does not query live Mi Cuenta Infonavit personal records, Buró de Crédito score adjustments, or employer compliance history.",
      "Does not compute individualized maximum loan amounts, notary/appraisal closing fees, or bank Cofinavit interest schedules."
    ],
    "assumptions": [
      "All MXN monetary amounts are computed in exact integer centavos (1 MXN = 100 centavos) with HALF_UP rounding to 2 decimal places.",
      "5% Subcuenta de Vivienda contribution is calculated directly on the entered monthly SBC (with an informational flag when SBC exceeds the 25-UMA IMSS ceiling of MXN 89,155.50/month)."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "mx-infonavit-pts-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "mx2026"
    }
  ],
  "format": {
    "currency": "MXN",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "totalPoints",
      "type": "integer",
      "min": "0",
      "max": "1500",
      "default": "1080",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "continuousBimestres",
      "type": "integer",
      "min": "0",
      "max": "300",
      "default": "6",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "age",
      "type": "integer",
      "min": "18",
      "max": "69",
      "default": "35",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "gender",
      "type": "enum",
      "options": [
        "M",
        "F"
      ],
      "default": "M",
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlySbcMxn",
      "type": "money",
      "min": "100",
      "max": "500000000",
      "default": "20000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "mx2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "minBimestres": "3",
      "five": "5",
      "twelve": "12",
      "maxTermCap": "30",
      "hundred": "100",
      "pointsThreshold": "1080",
      "umaMonthlyCentavos": "356622",
      "imss25UmaMonthlyCentavos": "8915550",
      "validGenderTable": {
        "M": "1",
        "F": "1"
      },
      "ageCapTable": {
        "M": "70",
        "F": "75"
      }
    }
  },
  "nodes": [
    {
      "id": "guardPoints",
      "op": "round.clamp",
      "args": [
        "$in.totalPoints"
      ],
      "hardMin": "0",
      "hardMax": "1500",
      "errorField": "totalPoints"
    },
    {
      "id": "guardBimestres",
      "op": "round.clamp",
      "args": [
        "$in.continuousBimestres"
      ],
      "hardMin": "0",
      "hardMax": "300",
      "errorField": "continuousBimestres"
    },
    {
      "id": "guardAge",
      "op": "round.clamp",
      "args": [
        "$in.age"
      ],
      "hardMin": "18",
      "hardMax": "69",
      "errorField": "age"
    },
    {
      "id": "genderValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validGenderTable",
        "$in.gender"
      ]
    },
    {
      "id": "guardGender",
      "op": "round.clamp",
      "args": [
        "$n.genderValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "gender"
    },
    {
      "id": "guardSbc",
      "op": "round.clamp",
      "args": [
        "$in.monthlySbcMxn"
      ],
      "hardMin": "100",
      "hardMax": "500000000",
      "errorField": "monthlySbcMxn"
    },
    {
      "id": "meetsPoints",
      "op": "logic.gte",
      "args": [
        "$in.totalPoints",
        "$p.pointsThreshold"
      ],
      "requires": [
        "$n.guardPoints"
      ]
    },
    {
      "id": "meetsBimestres",
      "op": "logic.gte",
      "args": [
        "$in.continuousBimestres",
        "$p.minBimestres"
      ],
      "requires": [
        "$n.guardBimestres"
      ]
    },
    {
      "id": "eligible",
      "op": "logic.and",
      "args": [
        "$n.meetsPoints",
        "$n.meetsBimestres"
      ],
      "requires": [
        "$n.guardPoints",
        "$n.guardBimestres",
        "$n.guardAge",
        "$n.guardGender",
        "$n.guardSbc"
      ]
    },
    {
      "id": "rawPointsShortfall",
      "op": "math.sub",
      "args": [
        "$p.pointsThreshold",
        "$in.totalPoints"
      ],
      "requires": [
        "$n.guardPoints"
      ]
    },
    {
      "id": "pointsShortfall",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.rawPointsShortfall"
      ]
    },
    {
      "id": "rawBimestresShortfall",
      "op": "math.sub",
      "args": [
        "$p.minBimestres",
        "$in.continuousBimestres"
      ],
      "requires": [
        "$n.guardBimestres"
      ]
    },
    {
      "id": "bimestresShortfall",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.rawBimestresShortfall"
      ]
    },
    {
      "id": "ageCapRaw",
      "op": "lookup.exact",
      "args": [
        "$p.ageCapTable",
        "$in.gender"
      ],
      "requires": [
        "$n.guardGender"
      ]
    },
    {
      "id": "ageCap",
      "op": "math.add",
      "args": [
        "$n.ageCapRaw",
        "$p.zero"
      ]
    },
    {
      "id": "yearsRemaining",
      "op": "math.sub",
      "args": [
        "$n.ageCap",
        "$in.age"
      ],
      "requires": [
        "$n.guardAge",
        "$n.guardGender"
      ]
    },
    {
      "id": "cappedTermYears",
      "op": "math.min",
      "args": [
        "$p.maxTermCap",
        "$n.yearsRemaining"
      ]
    },
    {
      "id": "maxTermYears",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.cappedTermYears"
      ]
    },
    {
      "id": "maxTermMonths",
      "op": "math.mul",
      "args": [
        "$n.maxTermYears",
        "$p.twelve"
      ]
    },
    {
      "id": "monthlySubcuentaMxn",
      "op": "math.mulDivRound",
      "args": [
        "$in.monthlySbcMxn",
        "$p.five",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardSbc"
      ]
    },
    {
      "id": "bimonthlySubcuentaMxn",
      "op": "math.mul",
      "args": [
        "$n.monthlySubcuentaMxn",
        "$p.two"
      ]
    },
    {
      "id": "annualSubcuentaMxn",
      "op": "math.mul",
      "args": [
        "$n.monthlySubcuentaMxn",
        "$p.twelve"
      ]
    },
    {
      "id": "sbcUmaHundredths",
      "op": "math.mulDivRound",
      "args": [
        "$in.monthlySbcMxn",
        "$p.hundred",
        "$p.umaMonthlyCentavos"
      ],
      "requires": [
        "$n.guardSbc"
      ]
    },
    {
      "id": "exceeds25UmaCap",
      "op": "logic.gt",
      "args": [
        "$in.monthlySbcMxn",
        "$p.imss25UmaMonthlyCentavos"
      ],
      "requires": [
        "$n.guardSbc"
      ]
    }
  ],
  "outputs": [
    {
      "id": "eligible",
      "ref": "$n.eligible",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "meetsPoints",
      "ref": "$n.meetsPoints",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "meetsBimestres",
      "ref": "$n.meetsBimestres",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "pointsShortfall",
      "ref": "$n.pointsShortfall",
      "type": "integer",
      "primary": false
    },
    {
      "id": "bimestresShortfall",
      "ref": "$n.bimestresShortfall",
      "type": "integer",
      "primary": false
    },
    {
      "id": "ageCap",
      "ref": "$n.ageCap",
      "type": "integer",
      "primary": false
    },
    {
      "id": "maxTermYears",
      "ref": "$n.maxTermYears",
      "type": "integer",
      "primary": true
    },
    {
      "id": "maxTermMonths",
      "ref": "$n.maxTermMonths",
      "type": "integer",
      "primary": false
    },
    {
      "id": "monthlySubcuentaMxn",
      "ref": "$n.monthlySubcuentaMxn",
      "type": "money",
      "primary": false
    },
    {
      "id": "bimonthlySubcuentaMxn",
      "ref": "$n.bimonthlySubcuentaMxn",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualSubcuentaMxn",
      "ref": "$n.annualSubcuentaMxn",
      "type": "money",
      "primary": false
    },
    {
      "id": "sbcUmaHundredths",
      "ref": "$n.sbcUmaHundredths",
      "type": "integer",
      "primary": false
    },
    {
      "id": "exceeds25UmaCap",
      "ref": "$n.exceeds25UmaCap",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
