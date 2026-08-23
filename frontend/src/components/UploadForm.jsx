import { useState, useRef } from 'react'
import { uploadMeeting, processMeeting } from '../api'

export default function UploadForm({ onNewMeeting }) {
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef()

  const allowed = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/x-m4a', 'audio/webm', 'audio/ogg', 'audio/flac', 'video/mp4', 'video/webm']

  const handleFile = (f) => {
    if (!f) return
    setError('')
    setFile(f)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleSubmit = async () => {
    if (!file) { setError('Please select an audio file.'); return }
    setUploading(true)
    setMessage('')
    setError('')
    try {
      setMessage('Uploading...')
      const { data: meeting } = await uploadMeeting(file, (e) => {
        setProgress(Math.round((e.loaded * 100) / e.total))
      })
      setMessage('Processing: transcribing + summarizing (this may take a minute)...')
      await processMeeting(meeting.id)
      setMessage('Done! Processing in background.')
      setFile(null)
      setProgress(0)
      if (onNewMeeting) onNewMeeting(meeting.id)
    } catch (err) {
      setError(err?.response?.data?.detail || err.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6 max-w-xl mx-auto">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Upload Meeting Audio</h2>

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
          dragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="audio/*,video/mp4,video/webm"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />
        <div className="text-4xl mb-2">🎙️</div>
        {file ? (
          <p className="text-sm font-medium text-blue-600">{file.name}</p>
        ) : (
          <p className="text-sm text-gray-500">Drag & drop audio file here, or click to browse<br />
            <span className="text-xs text-gray-400">MP3, WAV, M4A, WebM, OGG, FLAC supported</span>
          </p>
        )}
      </div>

      {uploading && progress > 0 && (
        <div className="mt-3">
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-2 bg-blue-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-xs text-gray-500 mt-1">{progress}% uploaded</p>
        </div>
      )}

      {message && <p className="mt-3 text-sm text-blue-600">{message}</p>}
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={!file || uploading}
        className="mt-4 w-full py-2 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {uploading ? 'Processing...' : 'Upload & Summarize'}
      </button>
    </div>
  )
}
