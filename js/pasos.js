// El orden en que se construye la peana (ver generar() en base.js).
// Va en un archivo aparte porque lo cargan la página y el trabajador de segundo plano.
// Con sitio para la figura, lo grande se coloca antes que lo menudo: si no, se quedaba sin hueco
const GRANDES = [pasoCofres, pasoBarriles, pasoBidon, pasoCajas, pasoLapidas];
const pasoGrandes = (c) => { if (c.sitio) for (const p of GRANDES) p(c); };
const enSuTurno = (p) => (c) => { if (!c.sitio) p(c); };
PASOS.push(pasoCharco, pasoAro, pasoDesnivel, pasoMedallon, pasoDestrozos, pasoLineas, pasoEscudo, pasoSuelo, pasoReservarMarcas, pasoPared, pasoRailes, pasoTronco, pasoPico, pasoGrandes, pasoColumna, pasoCristales, pasoSetas,
  pasoRaices, pasoTentaculos, pasoCalaveras, pasoArmas, pasoRocas, pasoMuro, enSuTurno(pasoLapidas), enSuTurno(pasoCofres),
  pasoEscombros, enSuTurno(pasoBarriles), enSuTurno(pasoBidon), enSuTurno(pasoCajas), pasoHielo, pasoCables, pasoAlambre, pasoDeporte, pasoPoste, pasoDientes, pasoEmblema, pasoSellos, pasoVelas,
  pasoHoguera, pasoCadenas, pasoLibros, pasoHuesos, pasoCasquillos, pasoMunicion, pasoHierba, pasoMarcas, pasoPlaca);
