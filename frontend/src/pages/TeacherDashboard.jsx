import React, { useEffect, useState } from 'react'
import api from '../services/api.js'
import { useToast } from '../hooks/useToast.js'
import Toast from '../components/Toast.jsx'
import Card from '../components/Card.jsx'
import Button from '../components/Button.jsx'
import Loading from '../components/Loading.jsx'

export default function TeacherDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingStudents, setLoadingStudents] = useState(true)
  const { toast, showToast, hideToast } = useToast()

  // Form states
  const [studentId, setStudentId] = useState('')
  const [attendance, setAttendance] = useState({ 
    date: new Date().toISOString().slice(0, 10), 
    status: 'P' 
  })
  const [marks, setMarks] = useState({ 
    subject: '', 
    unitTestNo: 1, 
    marksObtained: '', 
    maxMarks: '' 
  })
  const [notice, setNotice] = useState({ title: '', content: '' })
  const [message, setMessage] = useState({ 
    text: '', 
    isBulk: true, 
    toStudentId: '' 
  })

  // Load students on mount
  useEffect(() => {
    loadStudents()
  }, [])

  async function loadStudents() {
    try {
      setLoadingStudents(true)
      const { data } = await api.get('/api/students')
      setStudents(data)
      if (data.length > 0 && !studentId) {
        setStudentId(data[0].id.toString())
      }
    } catch (e) {
      showToast('Failed to load students', 'error')
    } finally {
      setLoadingStudents(false)
    }
  }

  async function saveAttendance() {
    if (!studentId) {
      showToast('Please select a student', 'error')
      return
    }
    setLoading(true)
    try {
      await api.post(`/api/attendance/${studentId}`, {
        date: attendance.date,
        status: attendance.status
      })
      showToast('Attendance marked successfully!', 'success')
      setAttendance({ ...attendance, date: new Date().toISOString().slice(0, 10) })
    } catch (e) {
      showToast(e.response?.data?.message || 'Failed to mark attendance', 'error')
    } finally {
      setLoading(false)
    }
  }

  async function saveMarks() {
    if (!studentId || !marks.subject || !marks.marksObtained || !marks.maxMarks) {
      showToast('Please fill in all fields', 'error')
      return
    }
    if (Number(marks.marksObtained) > Number(marks.maxMarks)) {
      showToast('Marks obtained cannot exceed max marks', 'error')
      return
    }
    setLoading(true)
    try {
      await api.post(`/api/marks/${studentId}`, {
        subject: marks.subject,
        unitTestNo: Number(marks.unitTestNo),
        marksObtained: Number(marks.marksObtained),
        maxMarks: Number(marks.maxMarks)
      })
      showToast('Marks added successfully!', 'success')
      setMarks({ subject: '', unitTestNo: marks.unitTestNo + 1, marksObtained: '', maxMarks: '' })
    } catch (e) {
      showToast(e.response?.data?.message || 'Failed to add marks', 'error')
    } finally {
      setLoading(false)
    }
  }

  async function saveNotice() {
    if (!notice.title || !notice.content) {
      showToast('Please fill in all fields', 'error')
      return
    }
    setLoading(true)
    try {
      await api.post('/api/notices', notice)
      showToast('Notice published successfully!', 'success')
      setNotice({ title: '', content: '' })
    } catch (e) {
      showToast(e.response?.data?.message || 'Failed to create notice', 'error')
    } finally {
      setLoading(false)
    }
  }

  async function sendMsg() {
    if (!message.text) {
      showToast('Please enter a message', 'error')
      return
    }
    if (!message.isBulk && !message.toStudentId) {
      showToast('Please select a student for individual message', 'error')
      return
    }
    setLoading(true)
    try {
      await api.post('/api/messages/send', {
        message: message.text,
        isBulk: message.isBulk,
        toStudentId: message.isBulk ? undefined : Number(message.toStudentId)
      })
      showToast('Message sent successfully!', 'success')
      setMessage({ text: '', isBulk: true, toStudentId: '' })
    } catch (e) {
      showToast(e.response?.data?.message || 'Failed to send message', 'error')
    } finally {
      setLoading(false)
    }
  }

  const selectedStudent = students.find(s => s.id.toString() === studentId)

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg p-6 shadow-lg">
        <h1 className="text-3xl font-bold mb-2">Teacher Dashboard</h1>
        <p className="text-blue-100">Welcome back, {user?.name}</p>
      </div>

      {loadingStudents ? (
        <div className="flex justify-center py-8">
          <Loading size="lg" />
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Mark Attendance */}
          <Card title="Mark Attendance">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Student
                </label>
                <select
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  value={studentId}
                  onChange={e => setStudentId(e.target.value)}
                  disabled={loading}
                >
                  <option value="">Select a student</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} - {s.class} (Roll: {s.roll_no})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    value={attendance.date}
                    onChange={e => setAttendance({ ...attendance, date: e.target.value })}
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    value={attendance.status}
                    onChange={e => setAttendance({ ...attendance, status: e.target.value })}
                    disabled={loading}
                  >
                    <option value="P">Present</option>
                    <option value="A">Absent</option>
                  </select>
                </div>
              </div>

              <Button
                onClick={saveAttendance}
                loading={loading}
                disabled={!studentId || loading}
                className="w-full"
              >
                Mark Attendance
              </Button>
            </div>
          </Card>

          {/* Add Marks */}
          <Card title="Add Unit Test Marks">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Student
                </label>
                <select
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  value={studentId}
                  onChange={e => setStudentId(e.target.value)}
                  disabled={loading}
                >
                  <option value="">Select a student</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} - {s.class} (Roll: {s.roll_no})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="e.g., Math"
                    value={marks.subject}
                    onChange={e => setMarks({ ...marks, subject: e.target.value })}
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Unit Test #</label>
                  <input
                    type="number"
                    min="1"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    value={marks.unitTestNo}
                    onChange={e => setMarks({ ...marks, unitTestNo: Number(e.target.value) })}
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Marks Obtained</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="40"
                    value={marks.marksObtained}
                    onChange={e => setMarks({ ...marks, marksObtained: e.target.value })}
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Max Marks</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="50"
                    value={marks.maxMarks}
                    onChange={e => setMarks({ ...marks, maxMarks: e.target.value })}
                    disabled={loading}
                  />
                </div>
              </div>

              <Button
                onClick={saveMarks}
                loading={loading}
                disabled={!studentId || !marks.subject || !marks.marksObtained || !marks.maxMarks || loading}
                className="w-full"
              >
                Add Marks
              </Button>
            </div>
          </Card>

          {/* Create Notice */}
          <Card title="Create Notice">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter notice title"
                  value={notice.title}
                  onChange={e => setNotice({ ...notice, title: e.target.value })}
                  disabled={loading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                <textarea
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                  placeholder="Enter notice content"
                  value={notice.content}
                  onChange={e => setNotice({ ...notice, content: e.target.value })}
                  disabled={loading}
                />
              </div>
              <Button
                onClick={saveNotice}
                loading={loading}
                disabled={!notice.title || !notice.content || loading}
                className="w-full"
              >
                Publish Notice
              </Button>
            </div>
          </Card>

          {/* Send Message */}
          <Card title="Send Message">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                <textarea
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                  placeholder="Enter your message"
                  value={message.text}
                  onChange={e => setMessage({ ...message, text: e.target.value })}
                  disabled={loading}
                />
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={message.isBulk}
                    onChange={e => setMessage({ ...message, isBulk: e.target.checked, toStudentId: '' })}
                    disabled={loading}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Send to all parents</span>
                </label>
              </div>

              {!message.isBulk && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Student (Individual Message)
                  </label>
                  <select
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    value={message.toStudentId}
                    onChange={e => setMessage({ ...message, toStudentId: e.target.value })}
                    disabled={loading}
                  >
                    <option value="">Select a student</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} - {s.class} (Roll: {s.roll_no})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <Button
                onClick={sendMsg}
                loading={loading}
                disabled={!message.text || (!message.isBulk && !message.toStudentId) || loading}
                className="w-full"
              >
                Send Message
              </Button>
            </div>
          </Card>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  )
}
