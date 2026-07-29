import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { toast } from 'sonner'

const AudioContext = createContext()

// 3 Paisajes Sonoros 24h
export const PAISAJES_24H = [
  {
    id: 'amanecer',
    titulo: 'Amanecer en los Molles',
    horario: '06:00 AM · Coro de Aves',
    preset: 'env_amanecer',
    accentColor: '#f59e0b',
    descripcion: 'Brisa ligera con concierto matutino de aves silvestres.'
  },
  {
    id: 'mediodia',
    titulo: 'Mediodía Xerófilo',
    horario: '12:00 PM · Viento & Cigarras',
    preset: 'env_mediodia',
    accentColor: '#eab308',
    descripcion: 'Viento cálido de montaña y ecos entre las cactáceas.'
  },
  {
    id: 'noche',
    nombre: 'Noche en la Quewiña',
    titulo: 'Noche en la Quewiña',
    horario: '20:00 PM · Búhos & Grillos',
    preset: 'env_noche',
    accentColor: '#a855f7',
    descripcion: 'Viento nocturno sereno con el ululato del búho tucúquere cada 6s.'
  }
]

export function BioAudioProvider({ children }) {
  const [activeItem, setActiveItem] = useState(PAISAJES_24H[0])
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState(0.7)

  const audioCtxRef = useRef(null)
  const masterGainRef = useRef(null)
  const activeNodesRef = useRef([])
  const timerIntervalRef = useRef(null)
  const secondaryTimerRef = useRef(null)

  // Crear ruido de viento ambiental natural
  const createWindBuffer = (ctx) => {
    const bufferSize = ctx.sampleRate * 4
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let lastOut = 0.0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      data[i] = (lastOut + 0.02 * white) / 1.02
      lastOut = data[i]
      data[i] *= 2.2
    }
    return buffer
  }

  // Sintetizar sonidos orgánicos
  const triggerSound = (ctx, destination, type, vol) => {
    if (!ctx || ctx.state === 'closed') return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null

    if (panner) panner.pan.setValueAtTime(Math.random() * 1.2 - 0.6, now)

    let startFreq = 1600, endFreq = 2400, duration = 0.3

    if (type === 'owl_hoot') {
      startFreq = 520; endFreq = 360; duration = 0.85; osc.type = 'sine'

      const osc2 = ctx.createOscillator()
      const gain2 = ctx.createGain()
      osc2.type = 'triangle'
      osc2.frequency.setValueAtTime(startFreq * 0.5, now)
      osc2.frequency.exponentialRampToValueAtTime(endFreq * 0.5, now + duration * 0.5)
      gain2.gain.setValueAtTime(vol * 0.35, now)
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + duration)
      osc2.connect(gain2)
      if (panner) gain2.connect(panner)
      else gain2.connect(destination)
      osc2.start(now)
      osc2.stop(now + duration)
    } else if (type === 'bird_colibri') {
      startFreq = 3400; endFreq = 4600; duration = 0.12; osc.type = 'sine'
    } else if (type === 'bird_zorzal') {
      startFreq = 1050; endFreq = 1750; duration = 0.45; osc.type = 'sine'
    } else if (type === 'cricket_night') {
      startFreq = 4200; endFreq = 4400; duration = 0.08; osc.type = 'triangle'
    } else {
      startFreq = 1650; endFreq = 2550; duration = 0.32; osc.type = 'sine'
    }

    osc.frequency.setValueAtTime(startFreq, now)
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration * 0.5)
    osc.frequency.exponentialRampToValueAtTime(startFreq * 0.88, now + duration)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(vol * 1.5, now + 0.06)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

    osc.connect(gain)
    if (panner) { gain.connect(panner); panner.connect(destination) }
    else { gain.connect(destination) }

    osc.start(now)
    osc.stop(now + duration)
  }

  const triggerDoubleOwlHoot = (ctx, destination, vol = 0.45) => {
    triggerSound(ctx, destination, 'owl_hoot', vol)
    setTimeout(() => {
      if (audioCtxRef.current) {
        triggerSound(ctx, destination, 'owl_hoot', vol * 0.85)
      }
    }, 550)
  }

  // Reproducir item globalmente
  const playItem = (item = activeItem) => {
    if (isPlaying && activeItem?.id === item.id) {
      stopAudio()
      toast.info('Audio pausado')
      return
    }

    stopAudio()
    setActiveItem(item)

    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      }
      const ctx = audioCtxRef.current
      if (ctx.state === 'suspended') ctx.resume()

      const master = ctx.createGain()
      master.gain.setValueAtTime(isMuted ? 0 : volume * 0.85, ctx.currentTime)
      master.connect(ctx.destination)
      masterGainRef.current = master

      const preset = item.preset

      // 1. VIENTO AMBIENTAL AUDIBLE
      const windBuf = createWindBuffer(ctx)
      const windSrc = ctx.createBufferSource()
      windSrc.buffer = windBuf
      windSrc.loop = true

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      const targetCutoff = preset === 'env_noche' ? 350 : preset === 'env_mediodia' ? 480 : 360
      filter.frequency.setValueAtTime(targetCutoff, ctx.currentTime)

      const windGain = ctx.createGain()
      const targetWindVol = preset === 'env_noche' ? 0.25 : preset === 'env_mediodia' ? 0.25 : 0.14
      windGain.gain.setValueAtTime(targetWindVol, ctx.currentTime)

      windSrc.connect(filter)
      filter.connect(windGain)
      windGain.connect(master)
      windSrc.start()
      activeNodesRef.current.push(windSrc, windGain)

      // 2. TIMING DE FAUNA
      if (preset === 'env_noche') {
        triggerDoubleOwlHoot(ctx, master, 0.45)
        timerIntervalRef.current = setInterval(() => {
          if (audioCtxRef.current) triggerDoubleOwlHoot(ctx, master, 0.45)
        }, 6500)

        secondaryTimerRef.current = setInterval(() => {
          if (audioCtxRef.current) triggerSound(ctx, master, 'cricket_night', 0.06)
        }, 3500)
      } else if (preset === 'env_amanecer') {
        const playMorningBirds = () => {
          if (!audioCtxRef.current) return
          triggerSound(ctx, master, 'bird_monterita', 0.15)
          setTimeout(() => {
            if (audioCtxRef.current) triggerSound(ctx, master, 'bird_zorzal', 0.12)
          }, 2200)
        }
        playMorningBirds()
        timerIntervalRef.current = setInterval(playMorningBirds, 6000)
      } else if (preset === 'env_mediodia') {
        const playNoonChirps = () => {
          if (!audioCtxRef.current) return
          triggerSound(ctx, master, 'bird_colibri', 0.12)
        }
        playNoonChirps()
        timerIntervalRef.current = setInterval(playNoonChirps, 4500)
      } else {
        if (preset === 'owl_hoot') {
          triggerDoubleOwlHoot(ctx, master, 0.45)
          timerIntervalRef.current = setInterval(() => {
            if (audioCtxRef.current) triggerDoubleOwlHoot(ctx, master, 0.45)
          }, 6500)
        } else {
          const playSingleSpecies = () => {
            if (!audioCtxRef.current) return
            triggerSound(ctx, master, preset, 0.22)
            setTimeout(() => {
              if (audioCtxRef.current) triggerSound(ctx, master, preset, 0.18)
            }, 450)
          }
          playSingleSpecies()
          timerIntervalRef.current = setInterval(playSingleSpecies, 4000)
        }
      }

      setIsPlaying(true)
      toast.success(`Sonando de fondo: ${item.titulo || item.nombre}`)
    } catch (e) {
      console.warn('Audio play error:', e)
    }
  }

  // Detener audio
  const stopAudio = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current)
      timerIntervalRef.current = null
    }
    if (secondaryTimerRef.current) {
      clearInterval(secondaryTimerRef.current)
      secondaryTimerRef.current = null
    }

    activeNodesRef.current.forEach((n) => {
      try { if (n.stop) n.stop(); if (n.disconnect) n.disconnect() } catch (e) { }
    })
    activeNodesRef.current = []

    if (masterGainRef.current && audioCtxRef.current) {
      try {
        masterGainRef.current.gain.linearRampToValueAtTime(0.0001, audioCtxRef.current.currentTime + 0.1)
      } catch (e) { }
    }
    setIsPlaying(false)
  }

  // Control de volumen master
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setValueAtTime(isMuted ? 0 : volume * 0.85, audioCtxRef.current.currentTime)
    }
  }, [volume, isMuted])

  return (
    <AudioContext.Provider
      value={{
        activeItem,
        isPlaying,
        isMuted,
        volume,
        setVolume,
        setIsMuted,
        playItem,
        stopAudio
      }}
    >
      {children}
    </AudioContext.Provider>
  )
}

export function useBioAudio() {
  return useContext(AudioContext)
}
