<htm>
import React, { useEffect, useState } from 'react'
import io from 'socket.io-client'
import { Link } from 'react-router-dom'
import Upload from './Upload'
import LectureRoom from './LectureRoom'
import AdminPanel from './AdminPanel'
import Help from './Help'

export default function Dashboard({ token, onLogout }){
  const [me, setMe] = useState(null)
  const [alert, setAlert] = useState(null)
  const [page, setPage] = useState('home')
  useEffect(()=>{
    fetch('http://localhost:4000/api/student/me', { headers: { Authorization: 'Bearer ' + token } }).then(r=>r.json()).then(setMe).catch(()=>setMe(null))
    const s = io('http://localhost:4000')
    s.on('system-alert', (a)=> setAlert(a))
    return ()=> s.disconnect()
  },[])
  if(!me) return <div>Loading...</div>
  return (
    <div style={{padding:20}}>
      <h3>Welcome, {me.name} ({me.role})</h3>
      <nav style={{marginBottom:10}}>
        <button onClick={()=>setPage('home')}>Home</button>
  {me.role === 'LECTURER' && <button onClick={()=>setPage('upload')}>Upload</button>}
  {me.role === 'LECTURER' && <button onClick={()=>setPage('lecture')}>Lecture Room</button>}
  {me.role === 'ADMIN' && <button onClick={()=>setPage('admin')}>Admin</button>}
  <Link to="/help"><button>Help</button></Link>
      </nav>
      {alert && <div style={{background:'#fffae6',padding:10}}>ALERT: {alert.message}</div>}
      {page === 'home' && (
        <div>
          <h4>Your marks</h4>
          <ul>{(me.marks||[]).map(m => <li key={m.id}>{m.subject}: {m.score}</li>)}</ul>
        </div>
      )}
      {page === 'upload' && <Upload token={token} />}
      {page === 'lecture' && <LectureRoom token={token} />}
  {page === 'admin' && <AdminPanel token={token} />}
  {page === 'help' && <Help />}
      <button onClick={async ()=>{ await fetch('http://localhost:4000/api/logout', { method: 'POST', credentials: 'include' }); onLogout() }}>Logout</button>
    </div>
  )
}
</html>
