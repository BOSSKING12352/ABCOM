import React, { useRef, useState, useEffect } from 'react'
import io from 'socket.io-client'

export default function LectureRoom({ token }){
  const localRef = useRef()
  const [socket, setSocket] = useState(null)
  const [recordingUrl, setRecordingUrl] = useState(null)

  useEffect(()=>{
    const s = io('http://localhost:4000')
    setSocket(s)
    return ()=> s.disconnect()
  },[])

  async function startLocal() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true })
    localRef.current.srcObject = stream
    localRef.current.play()

    // simple recording demo: record and upload when stopped
    const recorder = new MediaRecorder(stream)
    const chunks = []
    recorder.ondataavailable = e => chunks.push(e.data)
    recorder.onstop = async () => {
      const blob = new Blob(chunks, { type: 'video/webm' })
      const fd = new FormData()
      fd.append('recording', blob, 'lecture-'+Date.now()+'.webm')
      // NOTE: replace lecture id as needed
      await fetch('http://localhost:4000/api/lectures/1/recording', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: fd })
      const url = URL.createObjectURL(blob)
      setRecordingUrl(url)
    }

    recorder.start()
    // stop after 10s for demo
    setTimeout(()=> recorder.stop(), 10000)
  }

  return (
    <div style={{padding:20}}>
      <h3>Lecture Room (Recording Demo)</h3>
      <video ref={localRef} style={{width:400}} muted />
      <div>
        <button onClick={startLocal}>Start Local + Record 10s</button>
      </div>
      {recordingUrl && <div>
        <h4>Recording</h4>
        <video src={recordingUrl} controls style={{width:400}} />
      </div>}
    </div>
  )
}
