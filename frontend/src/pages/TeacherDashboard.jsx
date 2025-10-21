import React, { useEffect, useState } from 'react'
import api from '../services/api.js'

export default function TeacherDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const [studentId, setStudentId] = useState('1')
  const [attendance, setAttendance] = useState({ date: new Date().toISOString().slice(0,10), status: 'P' })
  const [marks, setMarks] = useState({ subject: 'Math', unitTestNo: 1, marksObtained: 40, maxMarks: 50 })
  const [notice, setNotice] = useState({ title: 'Parent Meeting', content: 'Meeting on Friday 4 PM.' })
  const [message, setMessage] = useState({ text: 'Reminder: Submit homework', isBulk: true, toStudentId: '' })
  const [info, setInfo] = useState('')

  useEffect(() => { setInfo('') }, [])

  async function saveAttendance() {
    setInfo('')
    await api.post(`/api/attendance/${studentId}`, { date: attendance.date, status: attendance.status })
    setInfo('Attendance saved')
  }
  async function saveMarks() {
    setInfo('')
    await api.post(`/api/marks/${studentId}`, marks)
    setInfo('Marks saved')
  }
  async function saveNotice() {
    setInfo('')
    await api.post('/api/notices', notice)
    setInfo('Notice created')
  }
  async function sendMsg() {
    setInfo('')
    await api.post('/api/messages/send', {
      message: message.text,
      isBulk: message.isBulk,
      toStudentId: message.isBulk ? undefined : Number(message.toStudentId)
    })
    setInfo('Message sent')
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Teacher Dashboard</h1>
      <div className="text-sm text-gray-600">Welcome, {user?.name}</div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-semibold mb-3">Mark Attendance</h2>
          <div className="grid grid-cols-2 gap-3">
            <input className="border rounded px-3 py-2" placeholder="Student ID" value={studentId} onChange={e=>setStudentId(e.target.value)} />
            <input type="date" className="border rounded px-3 py-2" value={attendance.date} onChange={e=>setAttendance(a=>({...a, date:e.target.value}))} />
            <select className="border rounded px-3 py-2" value={attendance.status} onChange={e=>setAttendance(a=>({...a, status:e.target.value}))}>
              <option value="P">Present</option>
              <option value="A">Absent</option>
            </select>
            <button onClick={saveAttendance} className="bg-blue-600 text-white rounded px-3 py-2">Save</button>
          </div>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-semibold mb-3">Add Unit Test Marks</h2>
          <div className="grid grid-cols-2 gap-3">
            <input className="border rounded px-3 py-2" placeholder="Student ID" value={studentId} onChange={e=>setStudentId(e.target.value)} />
            <input className="border rounded px-3 py-2" placeholder="Subject" value={marks.subject} onChange={e=>setMarks(m=>({...m, subject:e.target.value}))} />
            <input type="number" className="border rounded px-3 py-2" placeholder="Unit Test No" value={marks.unitTestNo} onChange={e=>setMarks(m=>({...m, unitTestNo:Number(e.target.value)}))} />
            <input type="number" className="border rounded px-3 py-2" placeholder="Marks Obtained" value={marks.marksObtained} onChange={e=>setMarks(m=>({...m, marksObtained:Number(e.target.value)}))} />
            <input type="number" className="border rounded px-3 py-2" placeholder="Max Marks" value={marks.maxMarks} onChange={e=>setMarks(m=>({...m, maxMarks:Number(e.target.value)}))} />
            <button onClick={saveMarks} className="bg-blue-600 text-white rounded px-3 py-2">Save</button>
          </div>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-semibold mb-3">Create Notice</h2>
          <div className="grid grid-cols-2 gap-3">
            <input className="border rounded px-3 py-2 col-span-2" placeholder="Title" value={notice.title} onChange={e=>setNotice(n=>({...n, title:e.target.value}))} />
            <textarea className="border rounded px-3 py-2 col-span-2" placeholder="Content" value={notice.content} onChange={e=>setNotice(n=>({...n, content:e.target.value}))} />
            <button onClick={saveNotice} className="bg-blue-600 text-white rounded px-3 py-2">Publish</button>
          </div>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-semibold mb-3">Send Message</h2>
          <div className="space-y-3">
            <textarea className="border rounded px-3 py-2 w-full" placeholder="Message" value={message.text} onChange={e=>setMessage(m=>({...m, text:e.target.value}))} />
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={message.isBulk} onChange={e=>setMessage(m=>({...m, isBulk:e.target.checked}))} />
                Bulk
              </label>
              {!message.isBulk && (
                <input className="border rounded px-3 py-2" placeholder="To Student ID" value={message.toStudentId} onChange={e=>setMessage(m=>({...m, toStudentId:e.target.value}))} />
              )}
              <button onClick={sendMsg} className="bg-blue-600 text-white rounded px-3 py-2">Send</button>
            </div>
          </div>
        </div>
      </div>

      {info && <div className="text-green-700">{info}</div>}
    </div>
  )
}
