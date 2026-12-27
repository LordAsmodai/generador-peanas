// Índice del kit de placas: formas (con dónde va el texto) y familias de adornos.
// Medidas en mm, tal como vienen en el kit (peana de 32 mm; la app las adapta a otros tamaños).
const KIT = {
 "formas": {
  "clasica": {
   "nombre": "Clásica",
   "archivo": "forma-clasica",
   "pieza": "Text_Style_1_Standard_Large",
   "panel": {
    "z0": 1.6,
    "z1": 4,
    "r0": 16.86,
    "zr": 1.5,
    "pend": 0.248,
    "ancho": 24
   },
   "titulo": null
  },
  "clasica_t1": {
   "nombre": "Clásica con título",
   "archivo": "forma-clasica_t1",
   "pieza": "Text_Style_1_Standard_Large_Title_1",
   "panel": {
    "z0": 1.6,
    "z1": 4,
    "r0": 16.86,
    "zr": 1.5,
    "pend": 0.248,
    "ancho": 24
   },
   "titulo": {
    "z0": 4.65,
    "z1": 6,
    "r0": 16.94,
    "zr": 4.5,
    "pend": 0.26,
    "ancho": 16
   }
  },
  "clasica_t2": {
   "nombre": "Clásica con título 2",
   "archivo": "forma-clasica_t2",
   "pieza": "Text_Style_1_Standard_Large_Title_2",
   "panel": {
    "z0": 1.6,
    "z1": 4,
    "r0": 16.86,
    "zr": 1.5,
    "pend": 0.248,
    "ancho": 24
   },
   "titulo": {
    "z0": 4.65,
    "z1": 6,
    "r0": 16.94,
    "zr": 4.5,
    "pend": 0.26,
    "ancho": 14.5
   }
  },
  "redondeada": {
   "nombre": "Redondeada",
   "archivo": "forma-redondeada",
   "pieza": "Text_Style_1_Standard_Large_Rounded",
   "panel": {
    "z0": 1.6,
    "z1": 4,
    "r0": 16.86,
    "zr": 1.5,
    "pend": 0.248,
    "ancho": 24
   },
   "titulo": null
  },
  "redondeada_t1": {
   "nombre": "Redondeada con título",
   "archivo": "forma-redondeada_t1",
   "pieza": "Text_Style_1_Standard_Large_Rounded_Title_1",
   "panel": {
    "z0": 1.6,
    "z1": 4,
    "r0": 16.86,
    "zr": 1.5,
    "pend": 0.248,
    "ancho": 24
   },
   "titulo": {
    "z0": 4.65,
    "z1": 6,
    "r0": 16.94,
    "zr": 4.5,
    "pend": 0.26,
    "ancho": 16
   }
  },
  "redondeada_t2": {
   "nombre": "Redondeada con título 2",
   "archivo": "forma-redondeada_t2",
   "pieza": "Text_Style_1_Standard_Large_Rounded_Title_2",
   "panel": {
    "z0": 1.6,
    "z1": 4,
    "r0": 16.86,
    "zr": 1.5,
    "pend": 0.248,
    "ancho": 24
   },
   "titulo": {
    "z0": 4.65,
    "z1": 6,
    "r0": 16.94,
    "zr": 4.5,
    "pend": 0.26,
    "ancho": 14.5
   }
  },
  "marcas": {
   "nombre": "Con marcas",
   "archivo": "forma-marcas",
   "pieza": "Text_Style_1_Standard_Large_Rounded_Target",
   "panel": {
    "z0": 1.6,
    "z1": 4,
    "r0": 16.86,
    "zr": 1.5,
    "pend": 0.248,
    "ancho": 22.5
   },
   "titulo": null
  },
  "marcas2": {
   "nombre": "Con marcas 2",
   "archivo": "forma-marcas2",
   "pieza": "Text_Style_1_Standard_Large_Rounded_Target_2",
   "panel": {
    "z0": 1.6,
    "z1": 4,
    "r0": 16.86,
    "zr": 1.5,
    "pend": 0.248,
    "ancho": 22.5
   },
   "titulo": null
  },
  "estrecha": {
   "nombre": "Estrecha",
   "archivo": "forma-estrecha",
   "pieza": "Text_Style_1_Standard_Narrow",
   "panel": {
    "z0": 1.6,
    "z1": 4,
    "r0": 16.86,
    "zr": 1.5,
    "pend": 0.248,
    "ancho": 27
   },
   "titulo": null
  },
  "estrecha_t1": {
   "nombre": "Estrecha con título",
   "archivo": "forma-estrecha_t1",
   "pieza": "Text_Style_1_Standard_Narrow_Title_1",
   "panel": {
    "z0": 1.6,
    "z1": 4,
    "r0": 16.86,
    "zr": 1.5,
    "pend": 0.248,
    "ancho": 27
   },
   "titulo": {
    "z0": 4.65,
    "z1": 6,
    "r0": 16.94,
    "zr": 4.5,
    "pend": 0.26,
    "ancho": 18
   }
  },
  "estrecha_t2": {
   "nombre": "Estrecha con título 2",
   "archivo": "forma-estrecha_t2",
   "pieza": "Text_Style_1_Standard_Narrow_Title_2",
   "panel": {
    "z0": 1.6,
    "z1": 4,
    "r0": 16.86,
    "zr": 1.5,
    "pend": 0.248,
    "ancho": 27
   },
   "titulo": {
    "z0": 4.65,
    "z1": 6,
    "r0": 16.94,
    "zr": 4.5,
    "pend": 0.26,
    "ancho": 16
   }
  },
  "castillo": {
   "nombre": "Castillo",
   "archivo": "forma-castillo",
   "pieza": "text_style_1_Castle",
   "panel": {
    "z0": 1.6,
    "z1": 4,
    "r0": 16.86,
    "zr": 1.5,
    "pend": 0.248,
    "ancho": 24
   },
   "titulo": null
  },
  "d20": {
   "nombre": "Dado de 20",
   "archivo": "forma-d20",
   "pieza": "text_style_1_D20",
   "panel": {
    "z0": 1.6,
    "z1": 3.1,
    "r0": 16.86,
    "zr": 1.5,
    "pend": 0.248,
    "ancho": 24
   },
   "titulo": null
  },
  "joya": {
   "nombre": "Joya",
   "archivo": "forma-joya",
   "pieza": "Text_Style_1_Jewel",
   "panel": {
    "z0": 1.6,
    "z1": 3.1,
    "r0": 16.86,
    "zr": 1.5,
    "pend": 0.248,
    "ancho": 24
   },
   "titulo": null
  },
  "estandarte": {
   "nombre": "Estandarte",
   "archivo": "forma-estandarte",
   "pieza": "text_style_2_Banner",
   "panel": {
    "z0": 1.7,
    "z1": 4.9,
    "r0": 17.69,
    "zr": 1.5,
    "pend": 0.25,
    "ancho": 29
   },
   "titulo": null
  }
 },
 "adornos": {
  "balon_liso": {
   "nombre": "Balón liso",
   "archivo": "adorno-balon_liso",
   "variantes": [
    [
     "Versión 1",
     [
      "Normal_Ball_Clean_Style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "joya",
      "estandarte"
     ]
    ],
    [
     "Versión 2",
     [
      "Normal_Ball_Clean_Style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ]
   ]
  },
  "balon_cosido": {
   "nombre": "Balón cosido",
   "archivo": "adorno-balon_cosido",
   "variantes": [
    [
     "Versión 1",
     [
      "Normal_Stitched_Ball_Style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 2",
     [
      "Normal_Stitched_Ball_Style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "joya",
      "estandarte"
     ]
    ]
   ]
  },
  "balon_aro": {
   "nombre": "Balón con aro",
   "archivo": "adorno-balon_aro",
   "variantes": [
    [
     "Versión 1",
     [
      "Normal_Ball_Metal_Ring_Style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 2",
     [
      "Normal_Ball_Metal_Ring_Style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "joya",
      "estandarte"
     ]
    ]
   ]
  },
  "balon_pinchos": {
   "nombre": "Balón con pinchos",
   "archivo": "adorno-balon_pinchos",
   "variantes": [
    [
     "Versión 1",
     [
      "Normal_Spiked_Ball_Style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 2",
     [
      "Normal_Spiked_Ball_Style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "joya",
      "estandarte"
     ]
    ]
   ]
  },
  "balon_pinchos_aro": {
   "nombre": "Balón con pinchos y aro",
   "archivo": "adorno-balon_pinchos_aro",
   "variantes": [
    [
     "Versión 1",
     [
      "Normal_Spiked_Metal_Ring_Style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 2",
     [
      "Normal_Spiked_Metal_Ring_Style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "joya",
      "estandarte"
     ]
    ]
   ]
  },
  "balon_pinchos_metal": {
   "nombre": "Balón con pinchos de metal",
   "archivo": "adorno-balon_pinchos_metal",
   "variantes": [
    [
     "Versión 1",
     [
      "Normal_Ball_Metal_Spike_Style_1",
      "Normal_Ball_Clean_Style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 2",
     [
      "Normal_Ball_Metal_Spike_Style_2",
      "Normal_Ball_Clean_Style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "joya",
      "estandarte"
     ]
    ]
   ]
  },
  "calaveras": {
   "nombre": "Calaveras",
   "archivo": "adorno-calaveras",
   "variantes": [
    [
     "Versión 1",
     [
      "32mm_standard_squeleton_head_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 1 con tubos",
     [
      "32mm_standard_squeleton_head_style_1",
      "32mm_standard_tubes_to_front_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2",
     [
      "32mm_standard_squeleton_head_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2 con tubos",
     [
      "32mm_standard_squeleton_head_style_2",
      "32mm_standard_tubes_to_front_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 3",
     [
      "32mm_standard_squeleton_head_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 3 con tubos",
     [
      "32mm_standard_squeleton_head_style_3",
      "32mm_standard_tubes_to_front_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 4",
     [
      "32mm_standard_squeleton_head_style_4"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 4 con tubos",
     [
      "32mm_standard_squeleton_head_style_4",
      "32mm_standard_tubes_to_front_style_4"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ]
   ]
  },
  "escudos": {
   "nombre": "Escudos",
   "archivo": "adorno-escudos",
   "variantes": [
    [
     "Versión 1",
     [
      "32mm_standard_shield_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 1 con tubos",
     [
      "32mm_standard_shield_style_1",
      "32mm_standard_tubes_to_front_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2",
     [
      "32mm_standard_shield_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2 con tubos",
     [
      "32mm_standard_shield_style_2",
      "32mm_standard_tubes_to_front_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 3",
     [
      "32mm_standard_shield_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 3 con tubos",
     [
      "32mm_standard_shield_style_3",
      "32mm_standard_tubes_to_front_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 4",
     [
      "32mm_standard_shield_style_4"
     ],
     [
      "estandarte"
     ]
    ],
    [
     "Versión 4 con tubos",
     [
      "32mm_standard_shield_style_4",
      "32mm_standard_tubes_to_front_style_4"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ]
   ]
  },
  "aguila": {
   "nombre": "Águila imperial",
   "archivo": "adorno-aguila",
   "variantes": [
    [
     "Águila con soporte",
     [
      "32mm_standard_Imperium_style_20",
      "32Mm_Standard_Standard_Imperium_Stand_Style_20"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "d20",
      "joya",
      "estandarte"
     ]
    ],
    [
     "Solo el águila",
     [
      "32mm_standard_Imperium_style_20"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "d20",
      "joya",
      "estandarte"
     ]
    ]
   ]
  },
  "yinyang": {
   "nombre": "Yin-yang",
   "archivo": "adorno-yinyang",
   "variantes": [
    [
     "Versión 1",
     [
      "32mm_standard_yin_yang_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 1 con tubos",
     [
      "32mm_standard_yin_yang_style_1",
      "32mm_standard_tubes_to_front_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2",
     [
      "32mm_standard_yin_yang_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2 con tubos",
     [
      "32mm_standard_yin_yang_style_2",
      "32mm_standard_tubes_to_front_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 3",
     [
      "32mm_standard_yin_yang_style_3"
     ],
     [
      "estandarte"
     ]
    ],
    [
     "Versión 3 con tubos",
     [
      "32mm_standard_yin_yang_style_3",
      "32mm_standard_tubes_to_front_style_3"
     ],
     [
      "estandarte"
     ]
    ],
    [
     "Versión 4",
     [
      "32mm_standard_yin_yang_style_4"
     ],
     [
      "estandarte"
     ]
    ],
    [
     "Versión 4 con tubos",
     [
      "32mm_standard_yin_yang_style_4",
      "32mm_standard_tubes_to_front_style_4"
     ],
     [
      "estandarte"
     ]
    ]
   ]
  },
  "nuclear": {
   "nombre": "Símbolo nuclear",
   "archivo": "adorno-nuclear",
   "variantes": [
    [
     "Versión 1",
     [
      "32mm_standard_nuclear_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 1 con tubos",
     [
      "32mm_standard_nuclear_style_1",
      "32mm_standard_tubes_to_front_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2",
     [
      "32mm_standard_nuclear_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2 con tubos",
     [
      "32mm_standard_nuclear_style_2",
      "32mm_standard_tubes_to_front_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 3",
     [
      "32mm_standard_nuclear_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 3 con tubos",
     [
      "32mm_standard_nuclear_style_3",
      "32mm_standard_tubes_to_front_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 4",
     [
      "32mm_standard_nuclear_style_4"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 4 con tubos",
     [
      "32mm_standard_nuclear_style_4",
      "32mm_standard_tubes_to_front_style_4"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ]
   ]
  },
  "paraguas": {
   "nombre": "Paraguas",
   "archivo": "adorno-paraguas",
   "variantes": [
    [
     "Versión 1",
     [
      "32mm_standard_umbrella_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "castillo"
     ]
    ],
    [
     "Versión 1 con tubos",
     [
      "32mm_standard_umbrella_style_1",
      "32mm_standard_tubes_to_front_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "castillo"
     ]
    ],
    [
     "Versión 2",
     [
      "32mm_standard_umbrella_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "castillo"
     ]
    ],
    [
     "Versión 2 con tubos",
     [
      "32mm_standard_umbrella_style_2",
      "32mm_standard_tubes_to_front_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "castillo"
     ]
    ],
    [
     "Versión 3",
     [
      "32mm_standard_umbrella_style_3"
     ],
     [
      "estandarte"
     ]
    ],
    [
     "Versión 3 con tubos",
     [
      "32mm_standard_umbrella_style_3",
      "32mm_standard_tubes_to_front_style_3"
     ],
     [
      "estandarte"
     ]
    ],
    [
     "Versión 4",
     [
      "32mm_standard_umbrella_style_4"
     ],
     [
      "estandarte"
     ]
    ],
    [
     "Versión 4 con tubos",
     [
      "32mm_standard_umbrella_style_4",
      "32mm_standard_tubes_to_front_style_4"
     ],
     [
      "estandarte"
     ]
    ]
   ]
  },
  "rejillas": {
   "nombre": "Rejillas de aire",
   "archivo": "adorno-rejillas",
   "variantes": [
    [
     "Versión 1",
     [
      "32mm_standard_air_extraction_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 1 con tubos",
     [
      "32mm_standard_air_extraction_style_1",
      "32mm_standard_tubes_to_front_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2",
     [
      "32mm_standard_air_extraction_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2 con tubos",
     [
      "32mm_standard_air_extraction_style_2",
      "32mm_standard_tubes_to_front_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 3",
     [
      "32mm_standard_air_extraction_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 3 con tubos",
     [
      "32mm_standard_air_extraction_style_3",
      "32mm_standard_tubes_to_front_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 4",
     [
      "32mm_standard_air_extraction_style_4"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 4 con tubos",
     [
      "32mm_standard_air_extraction_style_4",
      "32mm_standard_tubes_to_front_style_4"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ]
   ]
  },
  "palancas": {
   "nombre": "Palancas",
   "archivo": "adorno-palancas",
   "variantes": [
    [
     "Versión 1",
     [
      "32mm_standard_joystick_controller_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 1 con tubos",
     [
      "32mm_standard_joystick_controller_style_1",
      "32mm_standard_tubes_to_front_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2",
     [
      "32mm_standard_joystick_controller_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2 con tubos",
     [
      "32mm_standard_joystick_controller_style_2",
      "32mm_standard_tubes_to_front_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 3",
     [
      "32mm_standard_joystick_controller_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 3 con tubos",
     [
      "32mm_standard_joystick_controller_style_3",
      "32mm_standard_tubes_to_front_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 4",
     [
      "32mm_standard_joystick_controller_style_4"
     ],
     [
      "estandarte"
     ]
    ],
    [
     "Versión 4 con tubos",
     [
      "32mm_standard_joystick_controller_style_4",
      "32mm_standard_tubes_to_front_style_4"
     ],
     [
      "estandarte"
     ]
    ]
   ]
  },
  "mandos": {
   "nombre": "Mandos laterales",
   "archivo": "adorno-mandos",
   "variantes": [
    [
     "Versión 1",
     [
      "32mm_standard_lateral_controller_2_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 1 con tubos",
     [
      "32mm_standard_lateral_controller_2_style_1",
      "32mm_standard_tubes_to_front_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2",
     [
      "32mm_standard_lateral_controller_2_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2 con tubos",
     [
      "32mm_standard_lateral_controller_2_style_2",
      "32mm_standard_tubes_to_front_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 3",
     [
      "32mm_standard_lateral_controller_2_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 3 con tubos",
     [
      "32mm_standard_lateral_controller_2_style_3",
      "32mm_standard_tubes_to_front_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 4",
     [
      "32mm_standard_lateral_controller_2_style_4"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 4 con tubos",
     [
      "32mm_standard_lateral_controller_2_style_4",
      "32mm_standard_tubes_to_front_style_4"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 5",
     [
      "32mm_standard_lateral_controller_3_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 5 con tubos",
     [
      "32mm_standard_lateral_controller_3_style_1",
      "32mm_standard_tubes_to_front_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 6",
     [
      "32mm_standard_lateral_controller_3_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 6 con tubos",
     [
      "32mm_standard_lateral_controller_3_style_2",
      "32mm_standard_tubes_to_front_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 7",
     [
      "32mm_standard_lateral_controller_3_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 7 con tubos",
     [
      "32mm_standard_lateral_controller_3_style_3",
      "32mm_standard_tubes_to_front_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 8",
     [
      "32mm_standard_lateral_controller_3_style_4"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 8 con tubos",
     [
      "32mm_standard_lateral_controller_3_style_4",
      "32mm_standard_tubes_to_front_style_4"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 9",
     [
      "32mm_standard_lateral_controller_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 9 con tubos",
     [
      "32mm_standard_lateral_controller_style_1",
      "32mm_standard_tubes_to_front_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 10",
     [
      "32mm_standard_lateral_controller_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 10 con tubos",
     [
      "32mm_standard_lateral_controller_style_2",
      "32mm_standard_tubes_to_front_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 11",
     [
      "32mm_standard_lateral_controller_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 11 con tubos",
     [
      "32mm_standard_lateral_controller_style_3",
      "32mm_standard_tubes_to_front_style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 12",
     [
      "32mm_standard_lateral_controller_style_4"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 12 con tubos",
     [
      "32mm_standard_lateral_controller_style_4",
      "32mm_standard_tubes_to_front_style_4"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ]
   ]
  },
  "tres_luces": {
   "nombre": "Tres luces",
   "archivo": "adorno-tres_luces",
   "variantes": [
    [
     "Versión 1",
     [
      "32Mm_Standard_Top3Lights_Style_20"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "joya",
      "estandarte"
     ]
    ]
   ]
  },
  "pernos": {
   "nombre": "Pernos",
   "archivo": "adorno-pernos",
   "variantes": [
    [
     "Versión 1",
     [
      "32mm_standard_Bolt_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2",
     [
      "32mm_standard_Bolt_style_2_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 3",
     [
      "32mm_standard_Bolt_style_2_2"
     ],
     [
      "estandarte"
     ]
    ],
    [
     "Versión 4",
     [
      "32mm_standard_Bolt_style_3_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 5",
     [
      "32mm_standard_Bolt_style_3_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 6",
     [
      "32mm_standard_Bolt_style_4_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 7",
     [
      "32mm_standard_Bolt_style_4_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 8",
     [
      "32mm_standard_Bolt_style_5"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 9",
     [
      "32mm_standard_Bolt_style_6"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "castillo"
     ]
    ],
    [
     "Versión 10",
     [
      "32mm_standard_Bolt_style_7_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 11",
     [
      "32mm_standard_Bolt_style_7_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 12",
     [
      "32mm_standard_Bolt_style_8_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 13",
     [
      "32mm_standard_Bolt_style_8_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 14",
     [
      "32mm_standard_Bolt_style_9_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 15",
     [
      "32mm_standard_Bolt_style_9_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 16",
     [
      "32mm_standard_Bolt_style_10_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 17",
     [
      "32mm_standard_Bolt_style_10_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ]
   ]
  },
  "tornillos": {
   "nombre": "Tornillos",
   "archivo": "adorno-tornillos",
   "variantes": [
    [
     "Versión 1",
     [
      "32mm_standard_Screw_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2",
     [
      "32mm_standard_Screw_style_2_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 3",
     [
      "32mm_standard_Screw_style_2_2"
     ],
     [
      "estandarte"
     ]
    ],
    [
     "Versión 4",
     [
      "32mm_standard_Screw_style_3_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 5",
     [
      "32mm_standard_Screw_style_3_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 6",
     [
      "32mm_standard_Screw_style_4_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 7",
     [
      "32mm_standard_Screw_style_4_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 8",
     [
      "32mm_standard_Screw_style_5"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 9",
     [
      "32mm_standard_Screw_style_6"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "castillo"
     ]
    ],
    [
     "Versión 10",
     [
      "32mm_standard_Screw_style_7_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 11",
     [
      "32mm_standard_Screw_style_7_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 12",
     [
      "32mm_standard_Screw_style_8_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 13",
     [
      "32mm_standard_Screw_style_8_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 14",
     [
      "32mm_standard_Screw_style_9_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 15",
     [
      "32mm_standard_Screw_style_9_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 16",
     [
      "32mm_standard_Screw_style_10_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "castillo"
     ]
    ],
    [
     "Versión 17",
     [
      "32mm_standard_Screw_style_10_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "castillo"
     ]
    ]
   ]
  },
  "remaches": {
   "nombre": "Remaches",
   "archivo": "adorno-remaches",
   "variantes": [
    [
     "Versión 1",
     [
      "32mm_standard_Sphere_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2",
     [
      "32mm_standard_Sphere_style_2_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 3",
     [
      "32mm_standard_Sphere_style_2_2"
     ],
     [
      "estandarte"
     ]
    ],
    [
     "Versión 4",
     [
      "32mm_standard_Sphere_style_3_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 5",
     [
      "32mm_standard_Sphere_style_3_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 6",
     [
      "32mm_standard_Sphere_style_4_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 7",
     [
      "32mm_standard_Sphere_style_4_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 8",
     [
      "32mm_standard_Sphere_style_5"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 9",
     [
      "32mm_standard_Sphere_style_6"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "castillo"
     ]
    ],
    [
     "Versión 10",
     [
      "32mm_standard_Sphere_style_7_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 11",
     [
      "32mm_standard_Sphere_style_7_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 12",
     [
      "32mm_standard_Sphere_style_8_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 13",
     [
      "32mm_standard_Sphere_style_8_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 14",
     [
      "32mm_standard_Sphere_style_9_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 15",
     [
      "32mm_standard_Sphere_style_9_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 16",
     [
      "32mm_standard_Sphere_style_10_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 17",
     [
      "32mm_standard_Sphere_style_10_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t2",
      "castillo"
     ]
    ]
   ]
  },
  "ruedas": {
   "nombre": "Ruedas laterales",
   "archivo": "adorno-ruedas",
   "variantes": [
    [
     "Versión 1",
     [
      "32mm_standard_side_wheel_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2",
     [
      "32mm_standard_side_wheel_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 3",
     [
      "32mm_standard_side_wheel_style_3"
     ],
     [
      "estandarte"
     ]
    ],
    [
     "Versión 4",
     [
      "32mm_standard_side_wheel_style_4"
     ],
     [
      "estandarte"
     ]
    ],
    [
     "Versión 5",
     [
      "32mm_standard_side_wheel_style_5"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 6",
     [
      "32mm_standard_side_wheel_style_6"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 7",
     [
      "32mm_standard_side_wheel_style_7"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 8",
     [
      "32mm_standard_side_wheel_style_8"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 9",
     [
      "32mm_standard_side_wheel_style_9"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 10",
     [
      "32mm_standard_side_wheel_style_10"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "castillo"
     ]
    ],
    [
     "Versión 11",
     [
      "32mm_standard_side_wheel_style_11"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 12",
     [
      "32mm_standard_side_wheel_style_12"
     ],
     [
      "clasica_t1",
      "clasica_t2",
      "redondeada_t1",
      "redondeada_t2",
      "estrecha_t1",
      "estrecha_t2"
     ]
    ],
    [
     "Versión 13",
     [
      "32mm_standard_side_wheel_style_13"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 14",
     [
      "32mm_standard_side_wheel_style_14"
     ],
     [
      "clasica_t1",
      "clasica_t2",
      "redondeada_t1",
      "redondeada_t2",
      "estrecha_t1",
      "estrecha_t2"
     ]
    ],
    [
     "Versión 15",
     [
      "32mm_standard_side_wheel_style_15"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "d20",
      "estandarte"
     ]
    ],
    [
     "Versión 16",
     [
      "32mm_standard_side_wheel_style_16"
     ],
     [
      "estandarte"
     ]
    ]
   ]
  },
  "ruedas_tubo": {
   "nombre": "Ruedas con tubo",
   "archivo": "adorno-ruedas_tubo",
   "variantes": [
    [
     "Versión 1",
     [
      "32mm_standard_side_wheel_style_1",
      "32mm_standard_tube_style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 2",
     [
      "32mm_standard_side_wheel_style_2",
      "32mm_standard_tube_style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 3",
     [
      "32mm_standard_side_wheel_style_3",
      "32mm_standard_tube_style_3"
     ],
     [
      "estandarte"
     ]
    ],
    [
     "Versión 4",
     [
      "32mm_standard_side_wheel_style_4",
      "32mm_standard_tube_style_4"
     ],
     [
      "estandarte"
     ]
    ],
    [
     "Versión 5",
     [
      "32mm_standard_side_wheel_style_5",
      "32mm_standard_tube_style_5"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 6",
     [
      "32mm_standard_side_wheel_style_6",
      "32mm_standard_tube_style_6"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 7",
     [
      "32mm_standard_side_wheel_style_7",
      "32mm_standard_tube_style_7"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 8",
     [
      "32mm_standard_side_wheel_style_8",
      "32mm_standard_tube_style_8"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 9",
     [
      "32mm_standard_side_wheel_style_9",
      "32mm_standard_tube_style_9"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 10",
     [
      "32mm_standard_side_wheel_style_10",
      "32mm_standard_tube_style_10"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "castillo"
     ]
    ],
    [
     "Versión 11",
     [
      "32mm_standard_side_wheel_style_11",
      "32mm_standard_tube_style_11"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ],
    [
     "Versión 12",
     [
      "32mm_standard_side_wheel_style_12",
      "32mm_standard_tube_style_12"
     ],
     [
      "clasica_t1",
      "clasica_t2",
      "redondeada_t1",
      "redondeada_t2",
      "estrecha_t1",
      "estrecha_t2"
     ]
    ],
    [
     "Versión 13",
     [
      "32mm_standard_side_wheel_style_13",
      "32mm_standard_tube_style_13"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo"
     ]
    ],
    [
     "Versión 14",
     [
      "32mm_standard_side_wheel_style_14",
      "32mm_standard_tube_style_14"
     ],
     [
      "clasica_t1",
      "clasica_t2",
      "redondeada_t1",
      "redondeada_t2",
      "estrecha_t1",
      "estrecha_t2"
     ]
    ],
    [
     "Versión 15",
     [
      "32mm_standard_side_wheel_style_15",
      "32mm_standard_tube_style_15"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "d20",
      "estandarte"
     ]
    ],
    [
     "Versión 16",
     [
      "32mm_standard_side_wheel_style_16",
      "32mm_standard_tube_style_16"
     ],
     [
      "estandarte"
     ]
    ]
   ]
  },
  "tubo_alto": {
   "nombre": "Tubo alto",
   "archivo": "adorno-tubo_alto",
   "variantes": [
    [
     "Versión 1",
     [
      "Normal_Tube_High_Style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "estandarte"
     ]
    ]
   ]
  },
  "tuberias": {
   "nombre": "Tuberías alrededor",
   "archivo": "adorno-tuberias",
   "variantes": [
    [
     "Versión 1",
     [
      "Normal_Piping_Cylinder_Style_1"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "d20",
      "estandarte"
     ]
    ],
    [
     "Versión 2",
     [
      "Normal_Piping_Cylinder_Style_2"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "d20",
      "estandarte"
     ]
    ],
    [
     "Versión 3",
     [
      "Normal_Piping_Cylinder_Style_3"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "d20",
      "estandarte"
     ]
    ],
    [
     "Versión 4",
     [
      "Normal_Piping_Cylinder_Style_4"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "d20",
      "estandarte"
     ]
    ],
    [
     "Versión 5",
     [
      "Normal_Piping_Cylinder_Style_5"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "d20",
      "estandarte"
     ]
    ],
    [
     "Versión 6",
     [
      "Normal_Piping_Cylinder_Style_6"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "d20",
      "estandarte"
     ]
    ],
    [
     "Versión 7",
     [
      "Normal_Piping_Cylinder_Style_7"
     ],
     [
      "clasica",
      "clasica_t1",
      "clasica_t2",
      "redondeada",
      "redondeada_t1",
      "redondeada_t2",
      "marcas",
      "marcas2",
      "estrecha",
      "estrecha_t1",
      "estrecha_t2",
      "castillo",
      "d20",
      "estandarte"
     ]
    ]
   ]
  }
 }
};
