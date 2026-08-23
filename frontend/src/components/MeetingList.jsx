import { deleteMeeting } from '../api'

const STATUS_STYLES = {
  uploaded: 'bg-gray-100 text-gray-600',
  transcribing: 'bg-yellow-100 text-yellow-700',
  transcribed: 'bg-blue-100 text-blue-700',
  summarizing: 'bg-purple-100 text-purple-700',
  completed: 'bg-green-100 text-green-700',
}

const STATUS_LABEL = {
  uploaded: '📁 Uploaded',
  transcribing: '🎙️ Transcribing...',
  transcribed: '📝 Transcribed',
  summarizing: '🤖 Summarizing...',
  completed: '✅ Completed',
}

export default function MeetingList({ meetings, selectedId, onSelect, onRefresh }) {
  const handleDelete = async (e, id) => {
    e.stopPropagation()
    if (!confirm('Delete this meeting?')) return
    try {
      await deleteMeeting(id)
      if (onRefresh) onRefresh()
    } catch (err) {
      alert('Delete failed: ' + (err?.response?.data?.detail || err.message))
    }
  }

  if (!meetings.length) {
    return (
      <div className="text-center text-gray-400 py-10">
        <div className="text-5xl mb-3">📂</div>
        <p>No meetings yet. Upload one above!</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {meetings.map((m) => {
        const isError = m.status.startsWith('error')
        const statusStyle = isError ? 'bg-red-100 text-red-700' : (STATUS_STYLES[m.status] || 'bg-gray-100 text-gray-600')
        const statusLabel = isError ? '❌ Error' : (STATUS_LABEL[m.status] || m.status)
        const isInProgress = ['transcribing', 'summarizing'].includes(m.status)
        return (
          <div
            key={m.id}
            onClick={() => onSelect(m.id)}
            className={`flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-all ${
              selectedId === m.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
            }`}
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">{m.original_name}</p>
              <p className="text-xs text-gray-400">{new Date(m.upload_time).toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-2 ml-3">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusStyle} flex items-center gap-1`}>
                {isInProgress && <span className="animate-spin inline-block">⏳</span>}
                {statusLabel}
              </span>
              <button
                onClick={(e) => handleDelete(e, m.id)}
                className="text-gray-300 hover:text-red-500 transition-colors text-sm"
                title="Delete"
              >✕</button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
