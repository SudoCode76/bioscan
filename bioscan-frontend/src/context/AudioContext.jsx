import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

const BioAudioContext = createContext(null)

export const PAISAJES_24H = [
  {
    id: 'amanecer',
    titulo: 'Amanecer en los Molles',
    horario: '06:00 · Coro de aves',
    preset: 'env_amanecer',
    descripcion: 'Brisa ligera con concierto matutino de aves silvestres.',
  },
  {
    id: 'mediodia',
    titulo: 'Mediodía Xerófilo',
    horario: '12:00 · Viento y cigarras',
    preset: 'env_mediodia',
    descripcion: 'Viento cálido de montaña y ecos entre las cactáceas.',
  },
  {
    id: 'noche',
    titulo: 'Noche en la Quewiña',
    horario: '20:00 · Búhos y grillos',
    preset: 'env_noche',
    descripcion: 'Viento nocturno sereno con el ululato del búho tucúquere.',
  },
]

function createWindBuffer(context) {
  const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate)
  const data = buffer.getChannelData(0)
  let previous = 0

  for (let index = 0; index < data.length; index += 1) {
    const whiteNoise = Math.random() * 2 - 1
    data[index] = (previous + 0.02 * whiteNoise) / 1.02
    previous = data[index]
    data[index] *= 2.2
  }

  return buffer
}

function triggerSound(context, destination, type, volume) {
  if (!context || context.state === 'closed') return

  const now = context.currentTime
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  const panner = context.createStereoPanner?.()
  let startFrequency = 1650
  let endFrequency = 2550
  let duration = 0.32

  if (panner) panner.pan.setValueAtTime(Math.random() * 1.2 - 0.6, now)

  if (type === 'owl_hoot') {
    startFrequency = 520
    endFrequency = 360
    duration = 0.85
    oscillator.type = 'sine'

    const harmonic = context.createOscillator()
    const harmonicGain = context.createGain()
    harmonic.type = 'triangle'
    harmonic.frequency.setValueAtTime(startFrequency * 0.5, now)
    harmonic.frequency.exponentialRampToValueAtTime(endFrequency * 0.5, now + duration * 0.5)
    harmonicGain.gain.setValueAtTime(volume * 0.35, now)
    harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    harmonic.connect(harmonicGain)
    harmonicGain.connect(panner || destination)
    harmonic.start(now)
    harmonic.stop(now + duration)
  } else if (type === 'bird_colibri') {
    startFrequency = 3400
    endFrequency = 4600
    duration = 0.12
  } else if (type === 'bird_zorzal') {
    startFrequency = 1050
    endFrequency = 1750
    duration = 0.45
  } else if (type === 'cricket_night') {
    startFrequency = 4200
    endFrequency = 4400
    duration = 0.08
    oscillator.type = 'triangle'
  }

  oscillator.frequency.setValueAtTime(startFrequency, now)
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration * 0.5)
  oscillator.frequency.exponentialRampToValueAtTime(startFrequency * 0.88, now + duration)
  gain.gain.setValueAtTime(0.001, now)
  gain.gain.linearRampToValueAtTime(volume * 1.5, now + 0.06)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  oscillator.connect(gain)
  gain.connect(panner || destination)
  if (panner) panner.connect(destination)
  oscillator.start(now)
  oscillator.stop(now + duration)
}

export function BioAudioProvider({ children }) {
  const [activeItem, setActiveItem] = useState(PAISAJES_24H[0])
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState(0.7)
  const audioContextRef = useRef(null)
  const masterGainRef = useRef(null)
  const activeNodesRef = useRef([])
  const primaryTimerRef = useRef(null)
  const secondaryTimerRef = useRef(null)
  const playbackIdRef = useRef(0)

  const clearPlayback = useCallback(() => {
    playbackIdRef.current += 1
    clearInterval(primaryTimerRef.current)
    clearInterval(secondaryTimerRef.current)
    primaryTimerRef.current = null
    secondaryTimerRef.current = null

    activeNodesRef.current.forEach((node) => {
      try {
        node.stop?.()
        node.disconnect?.()
      } catch {
        // El nodo ya había finalizado.
      }
    })
    activeNodesRef.current = []

    try {
      masterGainRef.current?.disconnect()
    } catch {
      // El nodo ya estaba desconectado.
    }
    masterGainRef.current = null
  }, [])

  const stopAudio = useCallback(() => {
    clearPlayback()
    setIsPlaying(false)
  }, [clearPlayback])

  const playItem = (item = activeItem) => {
    if (isPlaying && activeItem?.id === item.id) {
      stopAudio()
      toast.info('Audio pausado')
      return
    }

    clearPlayback()
    setActiveItem(item)

    try {
      const NativeAudioContext = window.AudioContext || window.webkitAudioContext
      if (!NativeAudioContext) throw new Error('Web Audio API no disponible')
      if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        audioContextRef.current = new NativeAudioContext()
      }

      const context = audioContextRef.current
      context.resume?.()
      const master = context.createGain()
      master.gain.setValueAtTime(isMuted ? 0 : volume * 0.85, context.currentTime)
      master.connect(context.destination)
      masterGainRef.current = master

      const windSource = context.createBufferSource()
      const filter = context.createBiquadFilter()
      const windGain = context.createGain()
      windSource.buffer = createWindBuffer(context)
      windSource.loop = true
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(item.preset === 'env_mediodia' ? 480 : item.preset === 'env_noche' ? 350 : 360, context.currentTime)
      windGain.gain.setValueAtTime(item.preset === 'env_amanecer' ? 0.14 : 0.25, context.currentTime)
      windSource.connect(filter)
      filter.connect(windGain)
      windGain.connect(master)
      windSource.start()
      activeNodesRef.current.push(windSource, filter, windGain)

      const playbackId = playbackIdRef.current
      const active = () => playbackIdRef.current === playbackId
      const sound = (type, level) => {
        if (active()) triggerSound(context, master, type, level)
      }
      const doubleOwlHoot = () => {
        sound('owl_hoot', 0.45)
        setTimeout(() => sound('owl_hoot', 0.38), 550)
      }

      if (item.preset === 'env_noche' || item.preset === 'owl_hoot') {
        doubleOwlHoot()
        primaryTimerRef.current = setInterval(doubleOwlHoot, 6500)
        if (item.preset === 'env_noche') {
          secondaryTimerRef.current = setInterval(() => sound('cricket_night', 0.06), 3500)
        }
      } else if (item.preset === 'env_amanecer') {
        const morningBirds = () => {
          sound('bird_monterita', 0.15)
          setTimeout(() => sound('bird_zorzal', 0.12), 2200)
        }
        morningBirds()
        primaryTimerRef.current = setInterval(morningBirds, 6000)
      } else if (item.preset === 'env_mediodia') {
        const noonBird = () => sound('bird_colibri', 0.12)
        noonBird()
        primaryTimerRef.current = setInterval(noonBird, 4500)
      } else {
        const speciesSong = () => {
          sound(item.preset, 0.22)
          setTimeout(() => sound(item.preset, 0.18), 450)
        }
        speciesSong()
        primaryTimerRef.current = setInterval(speciesSong, 4000)
      }

      setIsPlaying(true)
      toast.success(`Sonando de fondo: ${item.titulo || item.nombre}`)
    } catch (error) {
      clearPlayback()
      setIsPlaying(false)
      console.warn('Audio play error:', error)
      toast.error('El navegador no pudo iniciar el audio')
    }
  }

  useEffect(() => {
    if (masterGainRef.current && audioContextRef.current) {
      masterGainRef.current.gain.setValueAtTime(isMuted ? 0 : volume * 0.85, audioContextRef.current.currentTime)
    }
  }, [volume, isMuted])

  useEffect(() => () => {
    clearPlayback()
    audioContextRef.current?.close()
    audioContextRef.current = null
  }, [clearPlayback])

  return (
    <BioAudioContext.Provider value={{ activeItem, isPlaying, isMuted, volume, setVolume, setIsMuted, playItem, stopAudio }}>
      {children}
    </BioAudioContext.Provider>
  )
}

export function useBioAudio() {
  const context = useContext(BioAudioContext)
  if (!context) throw new Error('useBioAudio debe utilizarse dentro de BioAudioProvider')
  return context
}
