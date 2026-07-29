import test from 'node:test'
import assert from 'node:assert/strict'
import { crearNarracionTaxonomica, seleccionarVozEspanola } from './speech.js'

test('prioriza la voz boliviana y crea una narracion completa', () => {
  const voces = [{ lang: 'es-MX' }, { lang: 'es-BO' }, { lang: 'es-ES' }]
  assert.equal(seleccionarVozEspanola(voces), voces[1])

  const narracion = crearNarracionTaxonomica({
    nombre: 'Quewiña',
    nombre_cientifico: 'Polylepis besseri',
    tipo: 'planta',
    estado_conservacion: 'vulnerable',
    probabilidad: 94,
    descripcion: 'Árbol nativo del Cerro San Pedro',
  })
  assert.match(narracion, /Quewiña.*Polylepis besseri.*94 por ciento.*Árbol nativo/)
})
