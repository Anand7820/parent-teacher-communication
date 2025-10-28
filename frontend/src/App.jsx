import React from 'react'
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import TeacherDashboard from './pages/TeacherDashboard.jsx'
import ParentDashboard from './pages/ParentDashboard.jsx'

function RequireAuth({ children, role }) {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  if (!token || !user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to="/login" replace />
  return children
}

function TopBar() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const navigate = useNavigate()
  return (
    <div className="w-full bg-white shadow-sm">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="font-semibold">PTC App</Link>
        <div className="flex items-center gap-4">
          {user && <span className="text-sm text-gray-600">{user.name} ({user.role})</span>}
          {user ? (
            <button
              className="px-3 py-1.5 text-sm bg-gray-800 text-white rounded"
              onClick={() => { localStorage.clear(); navigate('/login') }}
            >Logout</button>
          ) : (
            <Link to="/login" className="px-3 py-1.5 text-sm bg-gray-800 text-white rounded">Login</Link>
          )}
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <div className="min-h-screen">
      <TopBar />
      <div className="max-w-5xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/teacher" element={<RequireAuth role="TEACHER"><TeacherDashboard /></RequireAuth>} />
          <Route path="/parent" element={<RequireAuth role="PARENT"><ParentDashboard /></RequireAuth>} />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </div>
  )
}
