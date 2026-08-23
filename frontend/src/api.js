import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000',
})

export const uploadMeeting = (file, onUploadProgress) => {
  const form = new FormData()
  form.append('file', file)
  return api.post('/meetings/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  })
}

export const listMeetings = () => api.get('/meetings/')
export const getMeeting = (id) => api.get(`/meetings/${id}`)
export const processMeeting = (id) => api.post(`/meetings/${id}/process`)
export const deleteMeeting = (id) => api.delete(`/meetings/${id}`)
