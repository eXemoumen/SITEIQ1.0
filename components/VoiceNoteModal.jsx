import { useEffect, useRef, useState } from 'react'
import { useLang } from '../context/LangContext.jsx'

function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0))
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

async function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

export default function VoiceNoteModal({
  coords,
  zones = [],
  zoneId = '',
  onZoneChange,
  onSave,
  onClose,
  onError,
}) {
  const { t } = useLang()
  const copy = {
    title: t.voiceNoteTitle || 'Voice Note',
    start: t.startRecording || 'Start Recording',
    stop: t.stopRecording || 'Stop',
    rerecord: t.reRecord || 'Re-record',
    save: t.saveVoiceNote || 'Save Voice Note',
    optionalText: t.optionalText || 'Optional description',
    optionalPh: t.optionalTextPlaceholder || 'Add context for this recording...',
    zone: t.zoneLabel || 'Zone',
    noZone: t.noZone || 'No zone',
    recording: t.recordingNow || 'Recording...',
    duration: t.durationLabel || 'Duration',
    cancel: t.cancel || 'Cancel',
  }

  const [status, setStatus] = useState('idle') // idle | recording | ready
  const [durationSec, setDurationSec] = useState(0)
  const [text, setText] = useState('')
  const [audioUrl, setAudioUrl] = useState('')

  const recorderRef = useRef(null)
  const streamRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)
  const startTimeRef = useRef(0)

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  const stopTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      stopTimer()
      stopTracks()
    }
  }, [])

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onError?.('Audio recording is not supported on this device.')
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      chunksRef.current = []
      setAudioUrl('')
      setDurationSec(0)
      setStatus('recording')

      const recorder = new MediaRecorder(stream)
      recorderRef.current = recorder
      startTimeRef.current = Date.now()

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      recorder.onstop = async () => {
        stopTimer()
        const elapsedSec = Math.max(
          1,
          Math.round((Date.now() - startTimeRef.current) / 1000),
        )
        setDurationSec(elapsedSec)
        setStatus('ready')

        try {
          const mimeType = recorder.mimeType || 'audio/webm'
          const blob = new Blob(chunksRef.current, { type: mimeType })
          const dataUrl = await blobToDataUrl(blob)
          setAudioUrl(dataUrl)
        } catch {
          onError?.('Unable to process recorded audio.')
        }

        stopTracks()
      }

      recorder.start()

      timerRef.current = setInterval(() => {
        setDurationSec(Math.round((Date.now() - startTimeRef.current) / 1000))
      }, 500)
    } catch {
      onError?.('Microphone access was denied.')
    }
  }

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop()
    }
  }

  const handleSave = () => {
    if (!audioUrl) return
    onSave?.({
      text: text.trim(),
      audioUrl,
      durationSec,
      coords,
    })
  }

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal voice-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{copy.title}</h2>

        {coords && (
          <div className="modal-location-badge">
            📍 {coords.lat.toFixed(5)}°N, {coords.lng.toFixed(5)}°E
            {coords.accuracy != null && ` — ±${Math.round(coords.accuracy)}m`}
          </div>
        )}

        <div className="voice-state">
          <div className={`voice-indicator${status === 'recording' ? ' recording' : ''}`} />
          <span>
            {status === 'recording' ? copy.recording : `${copy.duration}: ${formatDuration(durationSec)}`}
          </span>
        </div>

        {audioUrl && (
          <audio className="voice-preview" controls src={audioUrl} preload="metadata" />
        )}

        <textarea
          className="modal-textarea"
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={copy.optionalPh}
        />

        {zones.length > 0 && (
          <div className="form-group">
            <label className="form-label">{copy.zone}</label>
            <select
              className="form-input"
              value={zoneId || ''}
              onChange={(e) => onZoneChange?.(e.target.value)}
            >
              <option value="">{copy.noZone}</option>
              {zones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="voice-actions-row">
          {status !== 'recording' ? (
            <button className="btn-secondary" onClick={startRecording}>
              {audioUrl ? copy.rerecord : copy.start}
            </button>
          ) : (
            <button className="btn-secondary" onClick={stopRecording}>
              {copy.stop}
            </button>
          )}
          <button className="btn-primary" onClick={handleSave} disabled={!audioUrl}>
            {copy.save}
          </button>
        </div>

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose}>
            {copy.cancel}
          </button>
        </div>
      </div>
    </div>
  )
}
