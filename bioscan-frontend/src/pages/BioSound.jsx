import { Helmet } from 'react-helmet-async'
import BioSoundStudio from '../components/BioSoundStudio'

export default function BioSound() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030704] pb-16 pt-20">
      <Helmet>
        <title>Módulo Multimedia Bioacústica | BioScan Cochabamba</title>
        <meta
          name="description"
          content="Módulo multimedia interactivo de bioacústica y paisajes sonoros del Cerro San Pedro en Cochabamba."
        />
      </Helmet>
      <div className="pointer-events-none absolute left-1/2 top-1/4 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-emerald-500/5 blur-[140px]" />
      <BioSoundStudio />
    </div>
  )
}
