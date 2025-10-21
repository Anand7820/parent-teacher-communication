import React, { useEffect, useState } from 'react'
import api from '../services/api.js'

export default function ParentDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const studentId = user?.studentId
  const [attendance, setAttendance] = useState([])
  const [marks, setMarks] = useState([])
  const [notices, setNotices] = useState([])
  const [messages, setMessages] = useState([])
  const [range, setRange] = useState({ startDate: '', endDate: '' })

  async function loadAll() {
    if (!studentId) return
    const [a, m, n, ms] = await Promise.all([
      api.get(`/api/attendance/${studentId}`, { params: { ...range } }).then(r => r.data),
      api.get(`/api/marks/${studentId}`).then(r => r.data),
      api.get('/api/notices').then(r => r.data),
      api.get(`/api/messages/student/${studentId}`).then(r => r.data),
    ])
    setAttendance(a)
    setMarks(m)
    setNotices(n)
    setMessages(ms)
  }

  useEffect(() => { loadAll() }, [])

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Parent Dashboard</h1>
      <div className="text-sm text-gray-600">Hello, {user?.name}. Student ID: {studentId}</div>

      <div className="bg-white p-4 rounded shadow">
        <div className="flex items-end gap-3 mb-3">
          <div>
            <label className="block text-sm">Start Date</label>
            <input type="date" className="border rounded px-3 py-2" value={range.startDate} onChange={e=>setRange(r=>({...r, startDate:e.target.value}))} />
          </div>
          <div>
            <label className="block text-sm">End Date</label>
            <input type="date" className="border rounded px-3 py-2" value={range.endDate} onChange={e=>setRange(r=>({...r, endDate:e.target.value}))} />
          </div>
          <button className="bg-blue-600 text-white rounded px-3 py-2" onClick={loadAll}>Filter</button>
        </div>
        <h2 className="font-semibold mb-2">Attendance</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="p-2 border">Date</th>
                <th className="p-2 border">Status</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map((a,i) => (
                <tr key={i}>
                  <td className="p-2 border">{a.date}</td>
                  <td className="p-2 border">{a.status === 'P' ? 'Present' : 'Absent'}</td>
                </tr>
              ))}
              {!attendance.length && <tr><td className="p-2 border" colSpan="2">No records</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <h2 className="font-semibold mb-2">Unit Test Marks</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="p-2 border">Subject</th>
                <th className="p-2 border">Test #</th>
                <th className="p-2 border">Marks</th>
              </tr>
            </thead>
            <tbody>
              {marks.map((m,i) => (
                <tr key={i}>
                  <td className="p-2 border">{m.subject}</td>
                  <td className="p-2 border">{m.unitTestNo}</td>
                  <td className="p-2 border">{m.marksObtained} / {m.maxMarks}</td>
                </tr>
              ))}
              {!marks.length && <tr><td className="p-2 border" colSpan="3">No records</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <h2 className="font-semibold mb-2">Notices</h2>
        <ul className="list-disc pl-5 space-y-1">
          {notices.map(n => (
            <li key={n.id}><span className="font-medium">{n.title}:</span> {n.content}</li>
          ))}
          {!notices.length && <li>No notices</li>}
        </ul>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <h2 className="font-semibold mb-2">Messages</h2>
        <ul className="space-y-2">
          {messages.map(m => (
            <li key={m.id} className="border p-2 rounded">
              <div className="text-xs text-gray-500">{m.isBulk ? 'Bulk' : 'Personal'}</div>
              <div>{m.message}</div>
            </li>
          ))}
          {!messages.length && <li>No messages yet</li>}
        </ul>
      </div>
    </div>
  )
}
