import { useState, useEffect, useCallback } from 'react'
import UploadForm from './components/UploadForm'
import MeetingList from './components/MeetingList'
import MeetingDetail from './components/MeetingDetail'
import { listMeetings } from './api'

export default function App() {
  const [meetings, setMeetings] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [loadingList, setLoadingList] = useState(true)

  const fetchMeetings = useCallback(async () => {
    try {
      const { data } = await listMeetings()
      setMeetings(data)
    } catch (err) {
      console.error('Failed to fetch meetings', err)
    } finally {
      setLoadingList(false)
    }
  }, [])

  useEffect(() => {
    fetchMeetings()
    const interval = setInterval(fetchMeetings, 5000)
    return () => clearInterval(interval)
  }, [fetchMeetings])

  const handleNewMeeting = (id) => {
    setSelectedId(id)
    fetchMeetings()
  }

  const handleStatusChange = (id, status) => {
    setMeetings(prev =>
      prev.map(m => m.id === id ? { ...m, status } : m)
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 shadow-md">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center gap-3">
          <span className="text-3xl">🎙️</span>
          <div>
            <h1 className="text-xl font-bold text-white">Meeting Summarizer</h1>
            <p className="text-xs text-gray-400">Powered by Whisper + OpenRouter AI</p>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
          {/* Left Column: Upload (top) and History (bottom) */}
          <div className="lg:col-span-4 flex flex-col gap-6 h-full">
            <div className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700 shrink-0">
              <UploadForm onNewMeeting={handleNewMeeting} />
            </div>
            
            <div className="bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700 flex-1 overflow-hidden flex flex-col">
              <h2 className="text-base font-semibold text-gray-100 mb-4 flex items-center justify-between">
                <span>Meeting History</span>
                <span className="text-xs font-normal text-gray-400 bg-gray-700 px-2 py-1 rounded-full">{meetings.length}</span>
              </h2>
              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {loadingList ? (
                  <p className="text-sm text-gray-400 text-center py-8">Loading...</p>
                ) : (
                  <MeetingList
                    meetings={meetings}
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                    onRefresh={fetchMeetings}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Detail / Summary */}
          <div className="lg:col-span-8 bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-700 overflow-y-auto custom-scrollbar h-full">
            {selectedId ? (
              <MeetingDetail
                meetingId={selectedId}
                onStatusChange={handleStatusChange}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <div className="text-6xl mb-4 opacity-50">📋</div>
                <p className="text-lg">Select a meeting from the history to view its summary</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
