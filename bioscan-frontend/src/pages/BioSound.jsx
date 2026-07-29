import { Helmet } from 'react-helmet-async'
import BioSoundStudio from '../components/BioSoundStudio'

export default function BioSound() {
  return (
    <div className="pt-20 pb-16 min-h-screen bg-[#030704] relative overflow-hidden">
      <Helmet>
        <title>Módulo Multimedia Bioacústica | BioScan Cochabamba</title>
        <meta name="description" content="Módulo multimedia interactivo de bioacústica y paisajes sonoros del Cerro San Pedro en Cochabamba." />
      </Helmet>

      {/* Glows de fondo */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[140px] pointer-events-none" />

      <BioSoundStudio />
    </div>
  )
}
