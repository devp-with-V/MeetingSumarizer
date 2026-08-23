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
      setError('Failed to load meeting details.')
    } finally {
      setLoading(false)
    }
  }, [meetingId, onStatusChange])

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

  if (loading) return <div className="flex h-full items-center justify-center text-gray-500">Loading...</div>
  if (error) return <div className="flex h-full items-center justify-center text-red-400">{error}</div>
  if (!meeting) return null

  const isProcessing = POLLING_STATUSES.includes(meeting.status)
  const isError = meeting.status.startsWith('error')

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start justify-between border-b border-gray-700 pb-4">
        <div>
          <h2 className="font-bold text-gray-100 text-xl leading-tight mb-1">{meeting.original_name}</h2>
          <p className="text-xs text-gray-500">{new Date(meeting.upload_time).toLocaleString()}</p>
        </div>
        {!isProcessing && (
          <button
            onClick={handleReprocess}
            disabled={reprocessing}
            className="text-xs px-3 py-1.5 rounded-lg border border-gray-600 bg-gray-800 hover:bg-gray-700 text-gray-300 shrink-0 disabled:opacity-50 transition-colors"
          >
            {reprocessing ? 'Processing...' : '🔄 Reprocess'}
          </button>
        )}
      </div>

      {isProcessing && (
        <div className="bg-indigo-900/20 border border-indigo-800/30 rounded-xl p-5 flex items-center gap-4">
          <span className="animate-spin text-2xl text-indigo-400">⏳</span>
          <div>
            <p className="text-sm font-semibold text-indigo-300 mb-1">Processing your meeting…</p>
            <p className="text-xs text-indigo-400/80">
              {meeting.status === 'transcribing' ? 'Running Whisper transcription (this may take a few minutes)...' : 'Generating AI summary...'}
            </p>
          </div>
        </div>
      )}

      {isError && (
        <div className="bg-red-900/20 border border-red-800/30 rounded-xl p-5">
          <p className="text-sm text-red-400 font-semibold mb-1">Processing failed</p>
          <p className="text-xs text-red-300/80 mb-3">{meeting.status.replace('error: ', '')}</p>
          <button onClick={handleReprocess} className="text-xs text-red-400 hover:text-red-300 underline font-medium">Try again</button>
        </div>
      )}

      {!isProcessing && !isError && !meeting.summary && meeting.status === 'uploaded' && (
        <div className="text-center py-12 bg-gray-800/50 rounded-xl border border-gray-700">
          <p className="text-gray-400 text-sm mb-4">This meeting hasn't been processed yet.</p>
          <button
            onClick={handleReprocess}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            Start Processing
          </button>
        </div>
      )}

      {meeting.summary && <SummaryCard summary={meeting.summary} />}

      {meeting.transcript && (
        <TranscriptViewer text={meeting.transcript.text} />
      )}
    </div>
  )
}
