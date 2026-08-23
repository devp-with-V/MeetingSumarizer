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
      setMessage('Processing... (this may take a minute)')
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
    <div className="w-full">
      <h2 className="text-lg font-semibold text-gray-100 mb-3">Upload Audio</h2>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
          dragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-gray-600 hover:border-indigo-400 hover:bg-gray-700/50 bg-gray-700/30'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="audio/*,video/mp4,video/webm"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />
        <div className="text-3xl mb-2 opacity-80">🎙️</div>
        {file ? (
          <p className="text-sm font-medium text-indigo-400 truncate px-2">{file.name}</p>
        ) : (
          <p className="text-sm text-gray-400">Drag & drop or click to browse<br />
            <span className="text-xs text-gray-500 mt-1 block">MP3, WAV, M4A, WebM</span>
          </p>
        )}
      </div>

      {uploading && progress > 0 && (
        <div className="mt-3">
          <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
            <div className="h-1.5 bg-indigo-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-xs text-gray-400 mt-1">{progress}% uploaded</p>
        </div>
      )}

      {message && <p className="mt-3 text-sm text-indigo-400 font-medium">{message}</p>}
      {error && <p className="mt-3 text-sm text-red-400 font-medium">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={!file || uploading}
        className="mt-4 w-full py-2.5 px-4 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {uploading ? 'Processing...' : 'Upload & Summarize'}
      </button>
    </div>
  )
}
