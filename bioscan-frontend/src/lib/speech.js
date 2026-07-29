export function seleccionarVozEspanola(voces = []) {
  const idioma = (voz) => voz.lang?.toLowerCase()
  return voces.find((voz) => idioma(voz) === 'es-bo')
    || voces.find((voz) => idioma(voz) === 'es-es')
    || voces.find((voz) => idioma(voz)?.startsWith('es'))
    || null
}

export function crearNarracionTaxonomica(especie) {
  return [
    especie.nombre || especie.nombre_comun,
    especie.nombre_cientifico && `Nombre científico: ${especie.nombre_cientifico}`,
    especie.tipo && `Tipo: ${especie.tipo}`,
    especie.estado_conservacion && `Estado de conservación: ${especie.estado_conservacion}`,
    Number.isFinite(Number(especie.probabilidad)) && `Confianza: ${especie.probabilidad} por ciento`,
    especie.descripcion,
  ].filter(Boolean).join('. ')
}
