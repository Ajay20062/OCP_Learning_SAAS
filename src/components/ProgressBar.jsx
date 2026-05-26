import React from 'react'

export default function ProgressBar({ value }) {
  return (
    <div style={{ background: '#eee', height: 10, borderRadius: 5 }}>
      <div style={{ width: value + '%', background: 'green', height: '100%' }} />
    </div>
  )
}
