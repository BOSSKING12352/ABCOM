import React, { useState, useEffect } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Help from './pages/Help'
import { fetchWithAuth, setAuthToken, clearAuthToken } from './authHelper'

export default function App(){
  const [token, setToken] = useState(localStorage.getItem('token'))
  useEffect(()=>{
    if(token) { localStorage.setItem('token', token); setAuthToken(token) }
    else { localStorage.removeItem('token'); clearAuthToken() }
  },[token])
  const navigate = useNavigate()
  if(!token) return <Routes><Route path="/" element={<Login onLogin={(t)=>{ setToken(t); navigate('/') }} />} /><Route path="/help" element={<Help />} /></Routes>
  return (
    <Routes>
      <Route path="/" element={<Dashboard token={token} onLogout={()=>{ setToken(null); localStorage.removeItem('token') }} />} />
      <Route path="/help" element={<Help />} />
    </Routes>
  )
}
