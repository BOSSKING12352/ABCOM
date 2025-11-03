import React, { useState } from 'react'

export default function AdminPanel({ token }){
  const [msg, setMsg] = useState('')
  const [users, setUsers] = useState(null)
  const sendAlert = async () => {
    await fetch('http://localhost:4000/api/admin/alert', { method: 'POST', headers: { 'Content-Type':'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ message: msg }) })
    alert('Sent')
  }
  const loadUsers = async () => {
    const r = await fetch('http://localhost:4000/api/admin/users', { headers: { Authorization: 'Bearer ' + token } })
    const j = await r.json()
    setUsers(j)
  }
  return (
    <div style={{padding:20}}>
      <h3>Admin Panel</h3>
      <div>
        <textarea value={msg} onChange={e=>setMsg(e.target.value)} placeholder="Alert message" />
        <div>
          <button onClick={sendAlert}>Send System Alert</button>
        </div>
      </div>
      <div style={{marginTop:20}}>
        <button onClick={loadUsers}>Load Users</button>
        <pre>{users && JSON.stringify(users, null, 2)}</pre>
      </div>
    </div>
  )
}
