import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion'
import { Pause, Play, Square, Volume2 } from 'lucide-react'
import { seleccionarVozEspanola } from '../lib/speech'

let narracionActiva = null

export default function SpeechButton({ texto, titulo = 'Ficha taxonómica', className = '' }) {
  const id = useId()
  const [estado, setEstado] = useState('detenido')
  const triggerRef = useRef(null)
  const controlRef = useRef(null)
  const detenerRef = useRef(null)
  const reducirMovimiento = useReducedMotion()
  const abierto = estado !== 'detenido'
  const animando = estado === 'reproduciendo' && !reducirMovimiento
  const disponible = typeof window !== 'undefined'
    && 'speechSynthesis' in window
    && 'SpeechSynthesisUtterance' in window

  const detener = useCallback(() => {
    if (narracionActiva?.id !== id) return
    window.speechSynthesis.cancel()
    narracionActiva = null
    setEstado('detenido')
  }, [id])

  useEffect(() => {
    setEstado('detenido')
    return () => {
      if (narracionActiva?.id === id && disponible) {
        window.speechSynthesis.cancel()
        narracionActiva = null
      }
    }
  }, [disponible, id, texto])

  useEffect(() => {
    if (!abierto) return

    const overflowAnterior = document.body.style.overflow
    const trigger = triggerRef.current
    document.body.style.overflow = 'hidden'
    const frame = requestAnimationFrame(() => controlRef.current?.focus())
    const cerrarConEscape = (event) => {
      if (event.key === 'Escape') detener()
    }
    window.addEventListener('keydown', cerrarConEscape)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', cerrarConEscape)
      document.body.style.overflow = overflowAnterior
      trigger?.focus()
    }
  }, [abierto, detener])

  const alternar = () => {
    if (!disponible || !texto) return

    if (estado === 'reproduciendo') {
      window.speechSynthesis.pause()
      setEstado('pausado')
      return
    }

    if (estado === 'pausado') {
      window.speechSynthesis.resume()
      setEstado('reproduciendo')
      return
    }

    narracionActiva?.detener()
    const narracion = new window.SpeechSynthesisUtterance(texto)
    const voz = seleccionarVozEspanola(window.speechSynthesis.getVoices())
    narracion.lang = voz?.lang || 'es-BO'
    narracion.voice = voz
    narracion.rate = 0.95

    const finalizar = () => {
      if (narracionActiva?.id === id) narracionActiva = null
      setEstado('detenido')
    }
    narracion.onend = finalizar
    narracion.onerror = finalizar
    narracionActiva = { id, detener }
    setEstado('reproduciendo')
    window.speechSynthesis.speak(narracion)
  }

  const etiqueta = !disponible
    ? 'Audioguía no disponible'
    : estado === 'reproduciendo'
      ? 'Pausar audioguía'
      : estado === 'pausado'
        ? 'Continuar audioguía'
        : 'Escuchar ficha'

  const Icono = estado === 'reproduciendo' ? Pause : estado === 'pausado' ? Play : Volume2

  const mantenerFoco = (event) => {
    if (event.key !== 'Tab') return
    const primero = controlRef.current
    const ultimo = detenerRef.current
    if (event.shiftKey && document.activeElement === primero) {
      event.preventDefault()
      ultimo?.focus()
    } else if (!event.shiftKey && document.activeElement === ultimo) {
      event.preventDefault()
      primero?.focus()
    }
  }

  const overlay = typeof document !== 'undefined' && createPortal(
    <AnimatePresence>
      {abierto && (
        <Motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${id}-titulo`}
          aria-describedby={`${id}-estado`}
          onKeyDown={mantenerFoco}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-[#010302]/85 p-6 backdrop-blur-2xl"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(22,163,74,0.18),transparent_55%)]" />

          <Motion.div
            initial={{ opacity: 0, scale: 0.85, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 16 }}
            transition={{ type: 'spring', stiffness: 140, damping: 20 }}
            className="relative z-10 flex w-full max-w-lg flex-col items-center text-center"
          >
            <p
              id={`${id}-estado`}
              aria-live="polite"
              className="mb-10 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-300"
            >
              {estado === 'reproduciendo' ? 'Audioguía narrando' : 'Audioguía pausada'}
            </p>

            <div className="relative mb-12 flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
              {[0, 0.8].map((delay) => (
                <Motion.div
                  key={delay}
                  aria-hidden="true"
                  animate={animando
                    ? { scale: [0.82, 1.22], opacity: [0.45, 0] }
                    : { scale: 0.9, opacity: 0.12 }}
                  transition={animando
                    ? { duration: 2.4, delay, repeat: Infinity, ease: 'easeOut' }
                    : { duration: 0.3 }}
                  className="absolute inset-0 rounded-full border border-emerald-300/50"
                />
              ))}

              <Motion.div
                aria-hidden="true"
                animate={animando
                  ? {
                      scale: [1, 1.08, 0.98, 1],
                      rotate: [0, 3, -3, 0],
                      boxShadow: [
                        '0 0 50px rgba(16,185,129,0.35)',
                        '0 0 100px rgba(34,211,238,0.45)',
                        '0 0 65px rgba(16,185,129,0.4)',
                      ],
                    }
                  : {
                      scale: 0.94,
                      rotate: 0,
                      boxShadow: '0 0 35px rgba(16,185,129,0.2)',
                    }}
                transition={animando
                  ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.35 }}
                className="relative h-44 w-44 overflow-hidden rounded-full border border-white/20 bg-gradient-to-br from-emerald-300 via-primary to-cyan-500 sm:h-52 sm:w-52"
              >
                <Motion.div
                  animate={animando ? { rotate: 360, scale: [1, 1.18, 1] } : { rotate: 0, scale: 1 }}
                  transition={animando
                    ? { rotate: { duration: 8, repeat: Infinity, ease: 'linear' }, scale: { duration: 2.2, repeat: Infinity } }
                    : { duration: 0.3 }}
                  className="absolute -inset-10 rounded-[42%] bg-[conic-gradient(from_90deg,rgba(255,255,255,0.75),transparent,rgba(34,211,238,0.8),transparent,rgba(255,255,255,0.65))] mix-blend-overlay blur-xl"
                />
                <div className="absolute inset-5 rounded-full bg-[#02140c]/35 shadow-inner shadow-black/40 backdrop-blur-md" />
                <div className="absolute inset-0 flex items-center justify-center">
                  {estado === 'reproduciendo'
                    ? <Volume2 className="h-12 w-12 text-white drop-shadow-lg" />
                    : <Pause className="h-12 w-12 text-white/80 drop-shadow-lg" />}
                </div>
              </Motion.div>
            </div>

            <h2 id={`${id}-titulo`} className="mb-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
              {titulo}
            </h2>
            <p className="mb-10 text-sm text-slate-400">
              {estado === 'reproduciendo' ? 'Reproduciendo descripción taxonómica' : 'La narración está en pausa'}
            </p>

            <div className="flex w-full flex-col items-center gap-4 sm:w-auto sm:flex-row">
              <button
                ref={controlRef}
                type="button"
                onClick={alternar}
                aria-label={estado === 'reproduciendo' ? 'Pausar audioguía' : 'Continuar audioguía'}
                className="flex w-full min-w-40 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-black transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400 sm:w-auto"
              >
                {estado === 'reproduciendo'
                  ? <Pause className="h-5 w-5" aria-hidden="true" />
                  : <Play className="h-5 w-5" aria-hidden="true" />}
                {estado === 'reproduciendo' ? 'Pausar' : 'Continuar'}
              </button>
              <button
                ref={detenerRef}
                type="button"
                onClick={detener}
                aria-label="Detener y cerrar audioguía"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400 sm:w-auto"
              >
                <Square className="h-4 w-4" aria-hidden="true" />
                Detener
              </button>
            </div>
            <p className="mt-6 text-xs text-slate-600">Presiona Esc para cerrar</p>
          </Motion.div>
        </Motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )

  return (
    <>
      <div className={`flex gap-2 ${className}`} aria-live="polite">
        <button
          ref={triggerRef}
          type="button"
          onClick={alternar}
          disabled={!disponible || !texto}
          aria-label={etiqueta}
          aria-pressed={abierto}
          title={etiqueta}
          className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-semibold text-primary transition-all hover:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Icono className="h-4 w-4" aria-hidden="true" />
          {etiqueta}
        </button>
      </div>
      {overlay}
    </>
  )
}
