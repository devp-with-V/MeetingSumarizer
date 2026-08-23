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
    // Refresh list every 5s to pick up status changes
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-3">
          <span className="text-2xl">🎙️</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Meeting Summarizer</h1>
            <p className="text-xs text-gray-400">Powered by Whisper + OpenRouter AI</p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Upload Section */}
        <div className="mb-8">
          <UploadForm onNewMeeting={handleNewMeeting} />
        </div>

        {/* Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Meetings List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow p-4">
              <h2 className="text-base font-semibold text-gray-800 mb-3 flex items-center justify-between">
                <span>My Meetings</span>
                <span className="text-xs font-normal text-gray-400">{meetings.length} total</span>
              </h2>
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

          {/* Meeting Detail */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow p-6 min-h-64">
              {selectedId ? (
                <MeetingDetail
                  meetingId={selectedId}
                  onStatusChange={handleStatusChange}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-gray-300">
                  <div className="text-5xl mb-3">📋</div>
                  <p className="text-sm">Select a meeting to view its summary</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
