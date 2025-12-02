'use client'
import React from 'react'

export default function AudioEmbed() {
  const src = '/musicone.mp3'
  return (
    <div style={{ maxWidth: 720, margin: '12px auto 6px', borderRadius: 10, overflow: 'hidden', boxShadow: '0 6px 20px rgba(2,6,10,0.06)' }}>
      <audio controls preload="metadata" style={{ width: '100%', display: 'block' }}>
        <source src={src} type="audio/mpeg" />
        Seu navegador não suporta o elemento de áudio.
      </audio>
    </div>
  )
}
