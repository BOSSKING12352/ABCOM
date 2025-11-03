import React from 'react'

export default function Help(){
  return (
    <div style={{padding:12, maxWidth:900}}>
      <h2>Help & Quick Start</h2>
      <p>This help panel shows the main login flows, seeded credentials and quick API examples for each role in the system.</p>

      <h3>Seeded test accounts</h3>
      <ul>
        <li><strong>Student</strong>: <code>student@example.com</code> / <code>password123</code></li>
        <li><strong>Lecturer</strong>: <code>lecturer@example.com</code> / <code>password123</code></li>
        <li><strong>Admin</strong>: <code>admin@example.com</code> / <code>password123</code></li>
      </ul>

      <h3>How to login (web UI)</h3>
      <ol>
        <li>Make sure backend (http://localhost:4000) and frontend (Vite) servers are running.</li>
        <li>Use the Login form and enter an email and password from the list above.</li>
        <li>Successful login opens the Dashboard tailored to your role.</li>
      </ol>

      <h3>Role-specific quick actions</h3>
      <h4>Student</h4>
      <p>Students can view only their personal details and marks. API example:</p>
  <pre style={{background:'#f6f6f6',padding:8}}>{`GET http://localhost:4000/api/student/me  (Authorization: Bearer <token>)`}</pre>

      <h4>Lecturer</h4>
      <p>Lecturers can upload files and start lectures. Upload example:</p>
  <pre style={{background:'#f6f6f6',padding:8}}>{`POST http://localhost:4000/api/lecturer/upload  (multipart/form-data, field: file)`}</pre>

      <h4>Admin</h4>
      <p>Admins can broadcast alerts to all connected clients. Example:</p>
  <pre style={{background:'#f6f6f6',padding:8}}>{`POST http://localhost:4000/api/admin/alert  (body: { "message": "..." })`}</pre>

      <h3>Developer notes</h3>
      <ul>
        <li>Change seeded accounts in <code>backend/prisma/seed.js</code>.</li>
        <li>Access tokens are short-lived; the frontend uses a refresh token (HttpOnly cookie) to obtain new access tokens.</li>
        <li>For production: use cloud storage for uploads (S3), an SFU for large-scale live lectures, HTTPS, and secure secrets.</li>
      </ul>
    </div>
  )
}
