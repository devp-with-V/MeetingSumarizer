import { useEffect, useState, useCallback } from 'react'
import { getMeeting, processMeeting } from '../api'
import TranscriptViewer from './TranscriptViewer'
import SummaryCard from './SummaryCard'

const POLLING_STATUSES = ['transcribing', 'summarizing', 'uploaded']

export default function MeetingDetail({ meetingId, onStatusChange }) {
  const [meeting, setMeeting] = useState(null)
  const [loading, setLoading] = useState(true)
  const [reprocessing, setReprocessing] = useState(false)
  const [error, setError] = useState('')

  const fetchMeeting = useCallback(async () => {
    try {
      const { data } = await getMeeting(meetingId)
      setMeeting(data)
      if (onStatusChange) onStatusChange(meetingId, data.status)
    } catch (err) {
      setError('Failed to load meeting')
    } finally {
      setLoading(false)
    }
  }, [meetingId, onStatusChange])

  // Poll while processing
  useEffect(() => {
    setLoading(true)
    setError('')
    fetchMeeting()
  }, [meetingId])

  useEffect(() => {
    if (!meeting) return
    if (!POLLING_STATUSES.includes(meeting.status)) return
    const interval = setInterval(fetchMeeting, 3000)
    return () => clearInterval(interval)
  }, [meeting?.status, fetchMeeting])

  const handleReprocess = async () => {
    setReprocessing(true)
    try {
      await processMeeting(meetingId)
      await fetchMeeting()
    } catch (err) {
      setError(err?.response?.data?.detail || 'Reprocess failed')
    } finally {
      setReprocessing(false)
    }
  }

  if (loading) return <div className="text-center text-gray-400 py-16 text-sm">Loading...</div>
  if (error) return <div className="text-center text-red-500 py-16 text-sm">{error}</div>
  if (!meeting) return null

  const isProcessing = POLLING_STATUSES.includes(meeting.status)
  const isError = meeting.status.startsWith('error')

  return (
    <div>
      <div className="flex items-start justify-between mb-4 gap-2">
        <div>
          <h2 className="font-bold text-gray-800 text-lg leading-tight">{meeting.original_name}</h2>
          <p className="text-xs text-gray-400 mt-0.5">{new Date(meeting.upload_time).toLocaleString()}</p>
        </div>
        {!isProcessing && (
          <button
            onClick={handleReprocess}
            disabled={reprocessing}
            className="text-xs px-3 py-1 rounded-lg border border-gray-300 hover:bg-gray-100 text-gray-600 shrink-0 disabled:opacity-50"
          >
            {reprocessing ? '...' : '🔄 Reprocess'}
          </button>
        )}
      </div>

      {isProcessing && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-4 flex items-center gap-3">
          <span className="animate-spin text-xl">⏳</span>
          <div>
            <p className="text-sm font-medium text-yellow-800">Processing your meeting…</p>
            <p className="text-xs text-yellow-600 mt-0.5">
              {meeting.status === 'transcribing' ? 'Running Whisper transcription (this may take a few minutes)...' : 'Generating AI summary...'}
            </p>
          </div>
        </div>
      )}

      {isError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
          <p className="text-sm text-red-700 font-medium">Processing failed</p>
          <p className="text-xs text-red-500 mt-1">{meeting.status.replace('error: ', '')}</p>
          <button onClick={handleReprocess} className="mt-2 text-xs text-red-600 hover:underline">Try again</button>
        </div>
      )}

      {meeting.summary && <SummaryCard summary={meeting.summary} />}

      {meeting.transcript && (
        <div className="mt-4">
          <TranscriptViewer text={meeting.transcript.text} />
        </div>
      )}

      {meeting.status === 'uploaded' && !isProcessing && (
        <div className="text-center py-8">
          <p className="text-gray-500 text-sm mb-3">This meeting hasn't been processed yet.</p>
          <button
            onClick={handleReprocess}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
          >
            Start Processing
          </button>
        </div>
      )}
    </div>
  )
}
