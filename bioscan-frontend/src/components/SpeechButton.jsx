import { useCallback, useEffect, useId, useState } from 'react'
import { Pause, Play, Square, Volume2 } from 'lucide-react'
import { seleccionarVozEspanola } from '../lib/speech'

let narracionActiva = null

export default function SpeechButton({ texto, className = '' }) {
  const id = useId()
  const [estado, setEstado] = useState('detenido')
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

  return (
    <div className={`flex gap-2 ${className}`} aria-live="polite">
      <button
        type="button"
        onClick={alternar}
        disabled={!disponible || !texto}
        aria-label={etiqueta}
        aria-pressed={estado !== 'detenido'}
        title={etiqueta}
        className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-semibold text-primary transition-all hover:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Icono className="h-4 w-4" aria-hidden="true" />
        {etiqueta}
      </button>

      {estado !== 'detenido' && (
        <button
          type="button"
          onClick={detener}
          aria-label="Detener audioguía"
          title="Detener audioguía"
          className="flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 text-slate-300 transition-all hover:bg-white/10 hover:text-white"
        >
          <Square className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
