export default function SummaryCard({ summary }) {
  if (!summary) return null
  const { summary_text, key_decisions, action_items } = summary

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
        <h3 className="font-semibold text-blue-800 mb-1 flex items-center gap-2">
          💡 <span>Summary</span>
        </h3>
        <p className="text-sm text-blue-900 leading-relaxed">{summary_text}</p>
      </div>

      {/* Key Decisions */}
      {key_decisions?.length > 0 && (
        <div className="bg-green-50 rounded-xl p-4 border border-green-100">
          <h3 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
            ✅ <span>Key Decisions</span>
          </h3>
          <ul className="space-y-1">
            {key_decisions.map((d, i) => (
              <li key={i} className="text-sm text-green-900 flex items-start gap-2">
                <span className="mt-0.5 text-green-500 shrink-0">•</span>
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Items */}
      {action_items?.length > 0 && (
        <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
          <h3 className="font-semibold text-orange-800 mb-2 flex items-center gap-2">
            🎯 <span>Action Items</span>
          </h3>
          <div className="space-y-2">
            {action_items.map((item, i) => {
              const task = typeof item === 'string' ? item : item.task
              const owner = typeof item === 'object' ? item.owner : null
              const deadline = typeof item === 'object' ? item.deadline : null
              return (
                <div key={i} className="bg-white rounded-lg p-3 border border-orange-100">
                  <p className="text-sm font-medium text-orange-900">{task}</p>
                  <div className="flex gap-4 mt-1">
                    {owner && owner !== 'Unknown' && (
                      <span className="text-xs text-orange-600">👤 {owner}</span>
                    )}
                    {deadline && deadline !== 'Not specified' && (
                      <span className="text-xs text-orange-600">📅 {deadline}</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
