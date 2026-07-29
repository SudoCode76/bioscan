import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Play, Pause, Volume, Volume1, Volume2, VolumeX, Bird, Sun, Moon, Sunrise, 
  Sparkles, Music, Trees
} from 'lucide-react'
import { useBioAudio, PAISAJES_24H } from '../context/AudioContext'

// Cantos de Especies Emblemáticas del Cerro San Pedro
const ESPECIES_SONORAS = [
  {
    id: 'monterita',
    nombre: 'Monterita de Cochabamba',
    cientifico: 'Poospiza garleppi',
    categoria: 'Peligro Crítico (CR) · Endémica',
    cantoTipo: 'Trino Dulce Melódico',
    preset: 'bird_monterita',
    icon: Bird,
    badgeColor: 'bg-rose-500/20 text-rose-400 border-rose-500/30'
  },
  {
    id: 'buho',
    nombre: 'Búho Magallánico / Tucúquere',
    cientifico: 'Bubo virginianus nacurutu',
    categoria: 'Rapaz Nocturna Nativa',
    cantoTipo: 'Ululato Grave Espaciado',
    preset: 'owl_hoot',
    icon: Moon,
    badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
  },
  {
    id: 'colibri',
    nombre: 'Colibrí Estrella Andina',
    cientifico: 'Oreotrochilus adela',
    categoria: 'Casi Amenazada (NT) · Nativa',
    cantoTipo: 'Gorjeo Rápido de Alta Montaña',
    preset: 'bird_colibri',
    icon: Bird,
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
  },
  {
    id: 'zorzal',
    nombre: 'Zorzal de Cochabamba',
    cientifico: 'Turdus haplochrous',
    categoria: 'Vulnerable (VU) · Nativa',
    cantoTipo: 'Flauta Silbada Armónica',
    preset: 'bird_zorzal',
    icon: Bird,
    badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30'
  }
]

export default function BioSoundStudio() {
  const { activeItem, isPlaying, isMuted, volume, setVolume, setIsMuted, playItem } = useBioAudio()

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* CABECERA */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <motion.div 
          className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-4 py-1.5 rounded-full text-xs font-mono text-emerald-400 mb-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Trees className="w-4 h-4 text-emerald-400" />
          <span>EXPERIENCIA SONORA INMERSIVA GLOBAL</span>
        </motion.div>
        
        <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-3">
          Santuario de Sonidos Nativos
        </h2>
        <p className="text-slate-400 text-sm md:text-base leading-relaxed font-light">
          El sonido continuará reproduciéndose en segundo plano mientras navegas por cualquier sección de la aplicación.
        </p>
      </div>

      {/* SECCIÓN 1: PAISAJES SONOROS 24H */}
      <div className="mb-14">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">Paisajes Sonoros 24 Horas</h3>
            <p className="text-xs text-slate-400">Haz clic en cualquier tarjeta para iniciar la reproducción global.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PAISAJES_24H.map((p) => {
            const IconComp = p.icon || Sunrise
            const isThisPlaying = isPlaying && activeItem?.id === p.id

            return (
              <motion.div
                key={p.id}
                onClick={() => playItem(p)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`relative bg-gradient-to-b ${p.bgGradient} border rounded-3xl p-6 cursor-pointer transition-all duration-300 backdrop-blur-xl ${
                  isThisPlaying ? p.activeGlow : `border-white/10 ${p.borderGlow}`
                }`}
              >
                {/* Badge En Reproducción */}
                {isThisPlaying && (
                  <div className="absolute top-4 right-4 flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/40 px-3 py-1 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase">SONANDO DE FONDO</span>
                  </div>
                )}

                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-white shadow-xl">
                    <IconComp className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white">{p.titulo}</h4>
                    <span className="text-[10px] font-mono text-slate-400">{p.horario}</span>
                  </div>
                </div>

                <div className="mb-4">
                  <span className="inline-block text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full bg-white/10 text-emerald-400 border border-white/10 mb-2">
                    {p.tagline || 'PAISAJE SONORO'}
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed font-light">
                    {p.descripcion}
                  </p>
                </div>

                {/* Botón Acción Inmediata */}
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <span className="text-xs font-bold text-slate-300">
                    {isThisPlaying ? 'Pausar Sonido' : 'Tocar para Escuchar'}
                  </span>

                  <button
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform ${
                      isThisPlaying ? 'bg-emerald-500 text-white scale-110 shadow-lg' : `${p.btnBg || 'bg-white/10 text-white'} hover:scale-110`
                    }`}
                  >
                    {isThisPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* SECCIÓN 2: CANTOS DE ESPECIES INDIVIDUALES */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">Cantos de Especies Emblemáticas</h3>
            <p className="text-xs text-slate-400">Escucha el canto individual de cada ave nativa del Cerro San Pedro.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ESPECIES_SONORAS.map((esp) => {
            const IconComp = esp.icon
            const isThisPlaying = isPlaying && activeItem?.id === esp.id

            return (
              <motion.div
                key={esp.id}
                onClick={() => playItem(esp)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`group relative bg-[#030704]/90 border rounded-3xl p-5 cursor-pointer transition-all duration-300 backdrop-blur-xl ${
                  isThisPlaying 
                    ? 'border-emerald-500 bg-emerald-950/20 shadow-[0_0_30px_rgba(22,163,74,0.35)]' 
                    : 'border-white/10 hover:border-white/25 hover:bg-white/5'
                }`}
              >
                {/* Cabecera con Icono Logo de Especie y Botón de Play */}
                <div className="flex items-start justify-between mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                    <IconComp className="w-5 h-5" />
                  </div>

                  <button
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                      isThisPlaying ? 'bg-emerald-500 text-white scale-110 shadow-lg' : 'bg-white/10 text-slate-300 hover:bg-white/20'
                    }`}
                  >
                    {isThisPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>
                </div>

                <h4 className="text-sm font-bold text-white mb-0.5 leading-snug">{esp.nombre}</h4>
                <p className="text-[11px] italic text-slate-400 mb-3">{esp.cientifico}</p>

                <span className={`inline-block text-[9px] font-mono px-2.5 py-0.5 rounded-full border mb-3 ${esp.badgeColor}`}>
                  {esp.categoria}
                </span>

                <div className="text-[10px] font-mono text-emerald-400 font-bold border-t border-white/10 pt-3 flex justify-between">
                  <span className="text-slate-500">CANTO:</span>
                  <span>{esp.cantoTipo}</span>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

    </div>
  )
}
