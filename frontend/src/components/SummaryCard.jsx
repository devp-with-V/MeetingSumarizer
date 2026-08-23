export default function SummaryCard({ summary }) {
  if (!summary) return null
  const { summary_text, key_decisions, action_items } = summary

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="bg-indigo-900/20 rounded-xl p-5 border border-indigo-800/30">
        <h3 className="font-semibold text-indigo-300 mb-2 flex items-center gap-2">
          💡 <span>Summary</span>
        </h3>
        <p className="text-sm text-indigo-100/90 leading-relaxed">{summary_text}</p>
      </div>

      {/* Key Decisions */}
      {key_decisions?.length > 0 && (
        <div className="bg-emerald-900/20 rounded-xl p-5 border border-emerald-800/30">
          <h3 className="font-semibold text-emerald-400 mb-3 flex items-center gap-2">
            ✅ <span>Key Decisions</span>
          </h3>
          <ul className="space-y-2">
            {key_decisions.map((d, i) => (
              <li key={i} className="text-sm text-emerald-100/90 flex items-start gap-2">
                <span className="mt-0.5 text-emerald-500 shrink-0">•</span>
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Items */}
      {action_items?.length > 0 && (
        <div className="bg-amber-900/20 rounded-xl p-5 border border-amber-800/30">
          <h3 className="font-semibold text-amber-400 mb-3 flex items-center gap-2">
            🎯 <span>Action Items</span>
          </h3>
          <div className="space-y-3">
            {action_items.map((item, i) => {
              const task = typeof item === 'string' ? item : item.task
              const owner = typeof item === 'object' ? item.owner : null
              const deadline = typeof item === 'object' ? item.deadline : null
              return (
                <div key={i} className="bg-gray-800/50 rounded-lg p-3 border border-amber-800/20">
                  <p className="text-sm font-medium text-amber-100/90">{task}</p>
                  <div className="flex gap-4 mt-2">
                    {owner && owner !== 'Unknown' && (
                      <span className="text-xs text-amber-500 bg-amber-900/30 px-2 py-0.5 rounded">👤 {owner}</span>
                    )}
                    {deadline && deadline !== 'Not specified' && (
                      <span className="text-xs text-amber-500 bg-amber-900/30 px-2 py-0.5 rounded">📅 {deadline}</span>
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
