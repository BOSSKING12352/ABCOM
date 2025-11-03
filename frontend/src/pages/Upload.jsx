import React, { useState } from 'react'

export default function Upload({ token }){
  const [file, setFile] = useState(null)
  const [msg, setMsg] = useState('')
  const submit = async e => {
    e.preventDefault()
    if(!file) return setMsg('Select a file')
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('http://localhost:4000/api/lecturer/upload', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: fd })
    const data = await res.json()
    if(res.ok) setMsg('Uploaded')
    else setMsg(data.error || 'Upload failed')
  }
  return (
    <div style={{padding:20}}>
      <h3>Upload Notes / Media</h3>
      <form onSubmit={submit}>
        <input type="file" onChange={e=>setFile(e.target.files[0])} />
        <button>Upload</button>
      </form>
      {msg && <p>{msg}</p>}
    </div>
  )
}
