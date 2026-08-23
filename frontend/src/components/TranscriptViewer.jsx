import { useState } from 'react'

export default function TranscriptViewer({ text }) {
  const [expanded, setExpanded] = useState(false)
  const preview = text?.slice(0, 600)
  const isLong = text?.length > 600

  return (
    <div className="bg-gray-800/50 rounded-xl p-5 border border-gray-700">
      <h3 className="font-semibold text-gray-300 mb-3 flex items-center gap-2">
        📝 <span>Transcript</span>
      </h3>
      <div className={`text-sm text-gray-400 whitespace-pre-wrap leading-relaxed ${!expanded && isLong ? 'line-clamp-6' : ''}`}>
        {expanded || !isLong ? text : preview + '...'}
      </div>
      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-3 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          {expanded ? 'Show less ↑' : 'Read full transcript ↓'}
        </button>
      )}
    </div>
  )
}
