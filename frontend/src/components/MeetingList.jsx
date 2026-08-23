import { deleteMeeting } from '../api'

const STATUS_STYLES = {
  uploaded: 'bg-gray-700 text-gray-300 border-gray-600',
  transcribing: 'bg-yellow-900/40 text-yellow-400 border-yellow-800/50',
  transcribed: 'bg-blue-900/40 text-blue-400 border-blue-800/50',
  summarizing: 'bg-purple-900/40 text-purple-400 border-purple-800/50',
  completed: 'bg-green-900/40 text-green-400 border-green-800/50',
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
      <div className="text-center text-gray-500 py-10">
        <div className="text-4xl mb-3 opacity-50">📂</div>
        <p className="text-sm">No meetings yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {meetings.map((m) => {
        const isError = m.status.startsWith('error')
        const statusStyle = isError ? 'bg-red-900/40 text-red-400 border-red-800/50' : (STATUS_STYLES[m.status] || 'bg-gray-700 text-gray-300 border-gray-600')
        const statusLabel = isError ? '❌ Error' : (STATUS_LABEL[m.status] || m.status)
        const isInProgress = ['transcribing', 'summarizing'].includes(m.status)
        
        return (
          <div
            key={m.id}
            onClick={() => onSelect(m.id)}
            className={`flex flex-col p-3 rounded-xl cursor-pointer border transition-all ${
              selectedId === m.id ? 'border-indigo-500 bg-indigo-900/20' : 'border-gray-700 hover:bg-gray-700/50 bg-gray-800'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <p className="text-sm font-medium text-gray-200 truncate pr-2">{m.original_name}</p>
              <button
                onClick={(e) => handleDelete(e, m.id)}
                className="text-gray-500 hover:text-red-400 transition-colors text-xs shrink-0 p-1"
                title="Delete"
              >✕</button>
            </div>
            <div className="flex items-center justify-between">
              <span className={`text-[11px] px-2 py-0.5 rounded-full border ${statusStyle} flex items-center gap-1`}>
                {isInProgress && <span className="animate-spin inline-block">⏳</span>}
                {statusLabel}
              </span>
              <span className="text-[10px] text-gray-500">{new Date(m.upload_time).toLocaleDateString()}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
