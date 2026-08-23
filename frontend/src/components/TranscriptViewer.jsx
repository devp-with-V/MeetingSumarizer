import { useState } from 'react'

export default function TranscriptViewer({ text }) {
  const [expanded, setExpanded] = useState(false)
  const preview = text?.slice(0, 600)
  const isLong = text?.length > 600

  return (
    <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
      <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
        📝 <span>Transcript</span>
      </h3>
      <div className={`text-sm text-gray-700 whitespace-pre-wrap leading-relaxed ${!expanded && isLong ? 'line-clamp-6' : ''}`}>
        {expanded || !isLong ? text : preview + '...'}
      </div>
      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-2 text-xs text-blue-600 hover:underline"
        >
          {expanded ? 'Show less' : 'Show full transcript'}
        </button>
      )}
    </div>
  )
}
