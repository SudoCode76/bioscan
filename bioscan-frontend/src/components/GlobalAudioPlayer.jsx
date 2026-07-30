import { useState } from 'react'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { ChevronDown, ChevronUp, Pause, Play, Trees, Volume, Volume1, Volume2, VolumeX } from 'lucide-react'
import { PAISAJES_24H, useBioAudio } from '../context/AudioContext'

export default function GlobalAudioPlayer() {
  const { activeItem, isPlaying, isMuted, volume, setVolume, setIsMuted, playItem } = useBioAudio()
  const [expanded, setExpanded] = useState(false)
  const currentVolume = isMuted ? 0 : volume
  const percentage = Math.round(currentVolume * 100)
  const VolumeIcon = isMuted || currentVolume === 0
    ? VolumeX
    : currentVolume < 0.35
      ? Volume
      : currentVolume < 0.7
        ? Volume1
        : Volume2

  return (
    <div className="pointer-events-auto fixed bottom-6 left-6 z-[60] select-none">
      <AnimatePresence mode="wait">
        {expanded ? (
          <Motion.div
            key="expanded"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className="flex w-80 flex-col gap-3 rounded-3xl border border-white/15 bg-[#030704]/95 p-4 shadow-[0_10px_40px_rgba(0,0,0,0.6)] backdrop-blur-2xl md:w-96"
            aria-label="Reproductor global de paisajes sonoros"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Trees className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-400">Paisaje sonoro global</span>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Minimizar reproductor"
                className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => playItem(activeItem)}
                aria-label={isPlaying ? 'Pausar paisaje sonoro' : 'Reproducir paisaje sonoro'}
                className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-all ${
                  isPlaying
                    ? 'scale-105 bg-primary text-white shadow-[0_0_20px_rgba(22,163,74,0.5)]'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {isPlaying ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />}
              </button>
              <div>
                <p className="text-xs font-bold leading-tight text-white">{activeItem?.titulo || activeItem?.nombre}</p>
                <p className="font-mono text-[10px] text-slate-400">{isPlaying ? '● Sonando en segundo plano' : 'Pausado'}</p>
              </div>
            </div>

            <div className="flex gap-1.5" aria-label="Selección rápida de paisaje">
              {PAISAJES_24H.map((paisaje) => {
                const selected = activeItem?.id === paisaje.id && isPlaying
                return (
                  <button
                    key={paisaje.id}
                    type="button"
                    onClick={() => playItem(paisaje)}
                    aria-pressed={selected}
                    className={`flex-1 rounded-xl border px-2 py-1.5 font-mono text-[10px] font-bold transition-all ${
                      selected
                        ? 'border-primary bg-primary text-white shadow-md'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {paisaje.id.toUpperCase()}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-3 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                aria-label={isMuted ? 'Activar sonido' : 'Silenciar sonido'}
                aria-pressed={isMuted}
                className="p-1 text-slate-400 transition-colors hover:text-emerald-400"
              >
                <VolumeIcon className={`h-4 w-4 ${isMuted ? 'text-rose-400' : 'text-emerald-400'}`} aria-hidden="true" />
              </button>

              <div className="relative flex flex-1 items-center">
                <div
                  className="pointer-events-none absolute left-0 h-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                  style={{ width: `${percentage}%` }}
                />
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  value={currentVolume}
                  aria-label="Volumen del paisaje sonoro"
                  onChange={(event) => {
                    setVolume(Number(event.target.value))
                    if (isMuted) setIsMuted(false)
                  }}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-emerald-400"
                />
              </div>
              <span className={`min-w-8 text-right font-mono text-[10px] font-bold ${isMuted ? 'text-rose-400' : 'text-emerald-400'}`}>
                {isMuted ? 'MUTE' : `${percentage}%`}
              </span>
            </div>
          </Motion.div>
        ) : (
          <Motion.div
            key="minimized"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex items-center gap-2 rounded-full border border-white/15 bg-[#030704]/90 p-2 shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur-2xl"
          >
            <button
              type="button"
              onClick={() => playItem(activeItem)}
              aria-label={isPlaying ? 'Pausar paisaje sonoro' : 'Reproducir paisaje sonoro'}
              className={`flex h-9 w-9 items-center justify-center rounded-full ${
                isPlaying
                  ? 'animate-pulse bg-emerald-500 text-white shadow-[0_0_15px_rgba(22,163,74,0.6)]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {isPlaying ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="ml-0.5 h-4 w-4" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => setExpanded(true)}
              aria-label="Expandir reproductor"
              className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 text-left"
            >
              <span>
                <span className="block max-w-40 truncate text-xs font-bold leading-none text-white">
                  {isPlaying ? activeItem?.titulo || activeItem?.nombre : 'Audio de Fondo'}
                </span>
                <span className="font-mono text-[9px] leading-tight text-emerald-400">
                  {isPlaying ? '● Sonando en vivo' : 'Abrir controles'}
                </span>
              </span>
              <ChevronUp className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </button>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
