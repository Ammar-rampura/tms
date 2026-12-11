import { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'

const STORAGE_KEY = 'tms_music_muted'
const AMBIENT_VOLUME = 0.14

export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [muted, setMuted] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEY) === 'true'
  })

  useEffect(() => {
    const audio = new Audio('/music.mp3')
    audio.loop = true
    audio.volume = AMBIENT_VOLUME
    audio.muted = muted
    audioRef.current = audio

    const tryPlay = () => {
      if (!audioRef.current) return
      audioRef.current.play().catch(() => {
        // Browser blocked autoplay; will start on first user interaction
      })
    }

    tryPlay()

    const onFirstInteraction = () => {
      tryPlay()
      window.removeEventListener('pointerdown', onFirstInteraction)
      window.removeEventListener('keydown', onFirstInteraction)
    }

    window.addEventListener('pointerdown', onFirstInteraction)
    window.addEventListener('keydown', onFirstInteraction)

    return () => {
      window.removeEventListener('pointerdown', onFirstInteraction)
      window.removeEventListener('keydown', onFirstInteraction)
      audio.pause()
      audioRef.current = null
    }
  }, [])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = muted
      if (!muted && audioRef.current.paused) {
        audioRef.current.play().catch(() => {})
      }
    }
    localStorage.setItem(STORAGE_KEY, String(muted))
  }, [muted])

  return (
    <button
      type="button"
      onClick={() => setMuted((m) => !m)}
      aria-label={muted ? 'Unmute background music' : 'Mute background music'}
      title={muted ? 'Unmute background audio' : 'Mute background audio'}
      className="fixed bottom-4 right-4 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-brass-400/35 bg-[#0E2420]/90 text-brass-300 shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:border-brass-400 hover:text-brass-200 print:hidden"
    >
      {muted ? <VolumeX className="h-4 w-4 text-white/60" /> : <Volume2 className="h-4 w-4" />}
    </button>
  )
}
