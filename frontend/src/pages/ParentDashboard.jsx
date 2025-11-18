import React, { useEffect, useState } from 'react'
import api from '../services/api.js'
import { useToast } from '../hooks/useToast.js'
import Toast from '../components/Toast.jsx'
import Card from '../components/Card.jsx'
import Button from '../components/Button.jsx'
import Loading from '../components/Loading.jsx'

export default function ParentDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const studentId = user?.studentId
  const [attendance, setAttendance] = useState([])
  const [marks, setMarks] = useState([])
  const [notices, setNotices] = useState([])
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [range, setRange] = useState({ startDate: '', endDate: '' })
  const { toast, showToast, hideToast } = useToast()

  async function loadAll() {
    if (!studentId) {
      showToast('Student ID not found', 'error')
      return
    }
    setLoading(true)
    try {
      const params = {}
      if (range.startDate) params.startDate = range.startDate
      if (range.endDate) params.endDate = range.endDate

      const [a, m, n, ms] = await Promise.all([
        api.get(`/api/attendance/${studentId}`, { params }).then(r => r.data).catch(() => []),
        api.get(`/api/marks/${studentId}`).then(r => r.data).catch(() => []),
        api.get('/api/notices').then(r => r.data).catch(() => []),
        api.get(`/api/messages/student/${studentId}`).then(r => r.data).catch(() => []),
      ])
      setAttendance(a)
      setMarks(m)
      setNotices(n)
      setMessages(ms)
    } catch (e) {
      showToast('Failed to load data', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  // Calculate statistics
  const attendanceStats = {
    total: attendance.length,
    present: attendance.filter(a => a.status === 'P').length,
    absent: attendance.filter(a => a.status === 'A').length,
    percentage: attendance.length > 0 
      ? ((attendance.filter(a => a.status === 'P').length / attendance.length) * 100).toFixed(1)
      : 0
  }

  const marksStats = {
    total: marks.length,
    average: marks.length > 0
      ? (marks.reduce((sum, m) => sum + (m.marksObtained / m.maxMarks * 100), 0) / marks.length).toFixed(1)
      : 0
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  }

  const getSubjectColor = (subject) => {
    const colors = [
      'bg-blue-100 text-blue-800',
      'bg-green-100 text-green-800',
      'bg-purple-100 text-purple-800',
      'bg-yellow-100 text-yellow-800',
      'bg-pink-100 text-pink-800',
      'bg-indigo-100 text-indigo-800'
    ]
    const index = subject.charCodeAt(0) % colors.length
    return colors[index]
  }

  if (!studentId) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Student ID not found. Please contact support.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg p-6 shadow-lg">
        <h1 className="text-3xl font-bold mb-2">Parent Dashboard</h1>
        <p className="text-green-100">Hello, {user?.name}</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Attendance Rate</p>
              <p className="text-3xl font-bold text-blue-700">{attendanceStats.percentage}%</p>
              <p className="text-xs text-gray-600 mt-1">
                {attendanceStats.present} present / {attendanceStats.total} days
              </p>
            </div>
            <div className="text-4xl">📊</div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Average Marks</p>
              <p className="text-3xl font-bold text-green-700">{marksStats.average}%</p>
              <p className="text-xs text-gray-600 mt-1">
                {marksStats.total} test(s) recorded
              </p>
            </div>
            <div className="text-4xl">📈</div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Messages</p>
              <p className="text-3xl font-bold text-purple-700">{messages.length}</p>
              <p className="text-xs text-gray-600 mt-1">
                {messages.filter(m => !m.isBulk).length} personal
              </p>
            </div>
            <div className="text-4xl">💬</div>
          </div>
        </Card>
      </div>

      {/* Attendance Section */}
      <Card title="Attendance Records">
        <div className="mb-4">
          <div className="flex flex-wrap items-end gap-4 mb-4">
            <div className="flex-1 min-w-[150px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                value={range.startDate}
                onChange={e => setRange({ ...range, startDate: e.target.value })}
              />
            </div>
            <div className="flex-1 min-w-[150px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              <input
                type="date"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                value={range.endDate}
                onChange={e => setRange({ ...range, endDate: e.target.value })}
              />
            </div>
            <Button onClick={loadAll} variant="primary" disabled={loading}>
              Filter
            </Button>
            <Button onClick={() => { setRange({ startDate: '', endDate: '' }); loadAll(); }} variant="secondary">
              Clear
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loading />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-gray-50 border-b-2 border-gray-200">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {attendance.length > 0 ? (
                  attendance.map((a, i) => (
                    <tr key={i} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-800">{formatDate(a.date)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                          a.status === 'P' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {a.status === 'P' ? '✓ Present' : '✗ Absent'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="2" className="px-4 py-8 text-center text-gray-500">
                      No attendance records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Marks Section */}
      <Card title="Unit Test Marks">
        {loading ? (
          <div className="flex justify-center py-8">
            <Loading />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-gray-50 border-b-2 border-gray-200">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Subject</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Test #</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Marks</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Percentage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {marks.length > 0 ? (
                  marks.map((m, i) => {
                    const percentage = ((m.marksObtained / m.maxMarks) * 100).toFixed(1)
                    return (
                      <tr key={i} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getSubjectColor(m.subject)}`}>
                            {m.subject}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-800">Unit Test {m.unitTestNo}</td>
                        <td className="px-4 py-3 text-sm text-gray-800 font-medium">
                          {m.marksObtained} / {m.maxMarks}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-[100px]">
                              <div
                                className={`h-2 rounded-full ${
                                  percentage >= 80 ? 'bg-green-500' :
                                  percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                                style={{ width: `${Math.min(percentage, 100)}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium text-gray-700">{percentage}%</span>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan="4" className="px-4 py-8 text-center text-gray-500">
                      No marks recorded yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Notices Section */}
      <Card title="School Notices">
        {loading ? (
          <div className="flex justify-center py-8">
            <Loading />
          </div>
        ) : (
          <div className="space-y-4">
            {notices.length > 0 ? (
              notices.map(n => (
                <div key={n.id} className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded-r-lg">
                  <h3 className="font-semibold text-gray-800 mb-2">{n.title}</h3>
                  <p className="text-sm text-gray-600 mb-2">{n.content}</p>
                  <p className="text-xs text-gray-500">{formatDate(n.created_at)}</p>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 py-8">No notices available</p>
            )}
          </div>
        )}
      </Card>

      {/* Messages Section */}
      <Card title="Messages">
        {loading ? (
          <div className="flex justify-center py-8">
            <Loading />
          </div>
        ) : (
          <div className="space-y-3">
            {messages.length > 0 ? (
              messages.map(m => (
                <div
                  key={m.id}
                  className={`p-4 rounded-lg border-l-4 ${
                    m.isBulk
                      ? 'bg-yellow-50 border-yellow-500'
                      : 'bg-green-50 border-green-500'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className={`text-xs font-medium px-2 py-1 rounded ${
                      m.isBulk
                        ? 'bg-yellow-200 text-yellow-800'
                        : 'bg-green-200 text-green-800'
                    }`}>
                      {m.isBulk ? '📢 Bulk Message' : '💬 Personal Message'}
                    </span>
                    <span className="text-xs text-gray-500">{formatDate(m.created_at)}</span>
                  </div>
                  <p className="text-gray-800">{m.message}</p>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 py-8">No messages yet</p>
            )}
          </div>
        )}
      </Card>

      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  )
}
