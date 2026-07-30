import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Play, Pause, Volume, Volume1, Volume2, VolumeX, 
  Trees, ChevronUp, ChevronDown, Music, Disc
} from 'lucide-react'
import { useBioAudio, PAISAJES_24H } from '../context/AudioContext'

export default function GlobalAudioPlayer() {
  const { activeItem, isPlaying, isMuted, volume, setVolume, setIsMuted, playItem, stopAudio } = useBioAudio()
  const [expanded, setExpanded] = useState(false)

  const currentVol = isMuted ? 0 : volume
  const pct = Math.round(currentVol * 100)
  const VolIcon = isMuted || currentVol === 0 ? VolumeX : currentVol < 0.35 ? Volume : currentVol < 0.7 ? Volume1 : Volume2

  return (
    <div className="fixed bottom-6 left-6 z-50 pointer-events-auto select-none">
      <AnimatePresence mode="wait">
        
        {/* BARRA DESPLEGADA COMPLETA */}
        {expanded ? (
          <motion.div
            key="expanded"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className="bg-[#030704]/95 border border-white/15 p-4 rounded-3xl backdrop-blur-2xl shadow-[0_10px_40px_rgba(0,0,0,0.6)] w-80 md:w-96 flex flex-col gap-3"
          >
            {/* Header del Reproductor */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Trees className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider">
                  PAISAJE SONORO GLOBAL
                </span>
              </div>

              <button
                onClick={() => setExpanded(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                title="Minimizar reproductor"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            {/* Info del Audio Activo */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => playItem(activeItem)}
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                    isPlaying 
                      ? 'bg-primary text-white shadow-[0_0_20px_rgba(22,163,74,0.5)] scale-105' 
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </button>

                <div>
                  <p className="text-xs font-bold text-white leading-tight">
                    {activeItem?.titulo || activeItem?.nombre || 'Naturaleza del Cerro'}
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono">
                    {isPlaying ? '● Sonando en segundo plano' : 'Pausado'}
                  </p>
                </div>
              </div>
            </div>

            {/* Selector Rápido de Paisaje 24h */}
            <div className="flex gap-1.5 pt-1">
              {PAISAJES_24H.map((p) => {
                const isSelected = activeItem?.id === p.id && isPlaying
                return (
                  <button
                    key={p.id}
                    onClick={() => playItem(p)}
                    className={`flex-1 py-1.5 px-2 rounded-xl text-[10px] font-mono font-bold transition-all border ${
                      isSelected
                        ? 'bg-primary text-white border-primary shadow-md'
                        : 'bg-white/5 text-slate-400 border-white/10 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {p.id.toUpperCase()}
                  </button>
                )
              })}
            </div>

            {/* Control de Volumen Master */}
            <div className="flex items-center gap-3 pt-2 border-t border-white/10">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="text-slate-400 hover:text-emerald-400 transition-colors p-1"
              >
                <VolIcon className={`w-4 h-4 ${isMuted ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`} />
              </button>

              <div className="relative flex items-center flex-1">
                <div 
                  className="absolute left-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full pointer-events-none transition-all shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                  style={{ width: `${pct}%` }}
                />
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    setVolume(parseFloat(e.target.value))
                    if (isMuted) setIsMuted(false)
                  }}
                  className="w-full h-1.5 bg-white/15 rounded-full appearance-none cursor-pointer outline-none focus:outline-none accent-emerald-400 opacity-90 hover:opacity-100 transition-opacity"
                />
              </div>

              <span className={`text-[10px] font-mono font-bold min-w-[32px] text-right ${isMuted ? 'text-rose-400' : 'text-emerald-400'}`}>
                {isMuted ? 'MUTE' : `${pct}%`}
              </span>
            </div>

          </motion.div>
        ) : (
          /* BOTÓN FLOTANTE MINIMIZADO EN ESQUINA */
          <motion.div
            key="minimized"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex items-center gap-2 bg-[#030704]/90 border border-white/15 p-2 pr-4 rounded-full backdrop-blur-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)] hover:border-emerald-500/50 transition-all cursor-pointer group"
            onClick={() => setExpanded(true)}
          >
            <button
              onClick={(e) => {
                e.stopPropagation()
                playItem(activeItem)
              }}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform ${
                isPlaying
                  ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(22,163,74,0.6)] animate-pulse'
                  : 'bg-white/10 text-white group-hover:bg-white/20'
              }`}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>

            <div className="flex flex-col text-left">
              <span className="text-xs font-bold text-white leading-none">
                {isPlaying ? (activeItem?.titulo || activeItem?.nombre) : 'Audio de Fondo'}
              </span>
              <span className="text-[9px] font-mono text-emerald-400 leading-tight">
                {isPlaying ? '● Sonando en vivo' : 'Haz clic para desplegar'}
              </span>
            </div>

            <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors ml-1" />
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  )
}
