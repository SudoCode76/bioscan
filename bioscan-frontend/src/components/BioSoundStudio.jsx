import { motion as Motion } from 'framer-motion'
import { Bird, Moon, Pause, Play, Sunrise, Trees } from 'lucide-react'
import { PAISAJES_24H, useBioAudio } from '../context/AudioContext'

const ESPECIES_SONORAS = [
  {
    id: 'monterita',
    nombre: 'Monterita de Cochabamba',
    cientifico: 'Poospiza garleppi',
    categoria: 'Peligro Crítico (CR) · Endémica',
    cantoTipo: 'Trino dulce melódico',
    preset: 'bird_monterita',
    icon: Bird,
    badgeColor: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  },
  {
    id: 'buho',
    nombre: 'Búho Magallánico / Tucúquere',
    cientifico: 'Bubo virginianus nacurutu',
    categoria: 'Rapaz nocturna nativa',
    cantoTipo: 'Ululato grave espaciado',
    preset: 'owl_hoot',
    icon: Moon,
    badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  },
  {
    id: 'colibri',
    nombre: 'Colibrí Estrella Andina',
    cientifico: 'Oreotrochilus adela',
    categoria: 'Casi Amenazada (NT) · Nativa',
    cantoTipo: 'Gorjeo rápido de alta montaña',
    preset: 'bird_colibri',
    icon: Bird,
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  },
  {
    id: 'zorzal',
    nombre: 'Zorzal de Cochabamba',
    cientifico: 'Turdus haplochrous',
    categoria: 'Vulnerable (VU) · Nativa',
    cantoTipo: 'Flauta silbada armónica',
    preset: 'bird_zorzal',
    icon: Bird,
    badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  },
]

export default function BioSoundStudio() {
  const { activeItem, isPlaying, playItem } = useBioAudio()

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto mb-10 max-w-3xl text-center">
        <Motion.div
          className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-1.5 font-mono text-xs text-emerald-400"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Trees className="h-4 w-4" aria-hidden="true" />
          <span>EXPERIENCIA SONORA INMERSIVA GLOBAL</span>
        </Motion.div>

        <h2 className="mb-3 text-3xl font-extrabold tracking-tight text-white md:text-5xl">
          Santuario de Sonidos Nativos
        </h2>
        <p className="text-sm font-light leading-relaxed text-slate-400 md:text-base">
          El sonido continuará reproduciéndose en segundo plano mientras navegas por cualquier sección de la aplicación.
        </p>
      </div>

      <section className="mb-14" aria-labelledby="paisajes-sonoros">
        <div className="mb-6">
          <h3 id="paisajes-sonoros" className="text-xl font-bold tracking-tight text-white">Paisajes Sonoros 24 Horas</h3>
          <p className="text-xs text-slate-400">Selecciona una tarjeta para iniciar la reproducción global.</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PAISAJES_24H.map((paisaje) => {
            const activo = isPlaying && activeItem?.id === paisaje.id
            return (
              <Motion.button
                key={paisaje.id}
                type="button"
                onClick={() => playItem(paisaje)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                aria-pressed={activo}
                aria-label={`${activo ? 'Pausar' : 'Escuchar'} ${paisaje.titulo}`}
                className={`relative rounded-3xl border bg-gradient-to-b from-emerald-950/50 to-[#030704] p-6 text-left backdrop-blur-xl transition-all duration-300 ${
                  activo
                    ? 'border-emerald-500 shadow-[0_0_30px_rgba(22,163,74,0.35)]'
                    : 'border-white/10 hover:border-emerald-500/40'
                }`}
              >
                {activo && (
                  <span className="absolute right-4 top-4 flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/20 px-3 py-1">
                    <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
                    <span className="font-mono text-[10px] font-bold uppercase text-emerald-400">Sonando de fondo</span>
                  </span>
                )}

                <div className="mb-4 flex items-center gap-4">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-white shadow-xl">
                    <Sunrise className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-base font-bold text-white">{paisaje.titulo}</span>
                    <span className="font-mono text-[10px] text-slate-400">{paisaje.horario}</span>
                  </span>
                </div>

                <span className="mb-2 inline-block rounded-full border border-white/10 bg-white/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-emerald-400">
                  Paisaje sonoro
                </span>
                <span className="block min-h-12 text-xs font-light leading-relaxed text-slate-300">{paisaje.descripcion}</span>

                <span className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-xs font-bold text-slate-300">{activo ? 'Pausar sonido' : 'Tocar para escuchar'}</span>
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full ${activo ? 'bg-emerald-500 text-white' : 'bg-white/10 text-white'}`}>
                    {activo ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />}
                  </span>
                </span>
              </Motion.button>
            )
          })}
        </div>
      </section>

      <section className="mb-12" aria-labelledby="cantos-especies">
        <div className="mb-6">
          <h3 id="cantos-especies" className="text-xl font-bold tracking-tight text-white">Cantos de Especies Emblemáticas</h3>
          <p className="text-xs text-slate-400">Escucha el canto sintetizado de aves nativas del Cerro San Pedro.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ESPECIES_SONORAS.map((especie) => {
            const Icono = especie.icon
            const activo = isPlaying && activeItem?.id === especie.id
            return (
              <Motion.button
                key={especie.id}
                type="button"
                onClick={() => playItem(especie)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                aria-pressed={activo}
                aria-label={`${activo ? 'Pausar' : 'Escuchar'} canto de ${especie.nombre}`}
                className={`group relative rounded-3xl border bg-[#030704]/90 p-5 text-left backdrop-blur-xl transition-all duration-300 ${
                  activo
                    ? 'border-emerald-500 bg-emerald-950/20 shadow-[0_0_30px_rgba(22,163,74,0.35)]'
                    : 'border-white/10 hover:border-white/25 hover:bg-white/5'
                }`}
              >
                <span className="mb-4 flex items-start justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-emerald-400 transition-transform group-hover:scale-110">
                    <Icono className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className={`flex h-9 w-9 items-center justify-center rounded-full ${activo ? 'bg-emerald-500 text-white' : 'bg-white/10 text-slate-300'}`}>
                    {activo ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="ml-0.5 h-4 w-4" aria-hidden="true" />}
                  </span>
                </span>

                <span className="mb-0.5 block text-sm font-bold leading-snug text-white">{especie.nombre}</span>
                <span className="mb-3 block text-[11px] italic text-slate-400">{especie.cientifico}</span>
                <span className={`mb-3 inline-block rounded-full border px-2.5 py-0.5 font-mono text-[9px] ${especie.badgeColor}`}>
                  {especie.categoria}
                </span>
                <span className="flex justify-between border-t border-white/10 pt-3 font-mono text-[10px] font-bold text-emerald-400">
                  <span className="text-slate-500">CANTO:</span>
                  <span>{especie.cantoTipo}</span>
                </span>
              </Motion.button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
