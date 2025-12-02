'use client'
import React from 'react'
import AudioEmbed from './AudioEmbed'

function readStorage() {
  try {
    return JSON.parse(localStorage.getItem('pv_photos') || '[]')
  } catch { return [] }
}

export default function Gallery({ user, onLogout }: { user: any, onLogout: () => void }) {
  const [items, setItems] = React.useState(() => readStorage())
  const [caption, setCaption] = React.useState('')
  const [file, setFile] = React.useState<File | null>(null)

  React.useEffect(() => {
    localStorage.setItem('pv_photos', JSON.stringify(items))
  }, [items])

  const handleAdd = () => {
    if (!file) return alert('Escolha uma foto')
    const reader = new FileReader()
    reader.onload = () => {
      const src = reader.result as string
      const next = [{ src, caption, id: Date.now(), author: user.user }, ...items]
      setItems(next)
      setCaption('')
      setFile(null)
    }
    reader.readAsDataURL(file)
  }

  const handleDelete = (id: number) => {
    if (user.role !== 'admin') return alert('Sem permissão')
    setItems(items.filter(i => i.id !== id))
  }

  return (
    <div className="gallery-root">
      <header className="topbar">
        <div className="logoWrap"><img src="/pngpv.png" alt="logo" /></div>
        <div>
          <strong>{user.user}</strong> — <button onClick={onLogout} className="linkBtn">Sair</button>
        </div>
      </header>

      {/* Música adicionada: Je te laisserai des mots (piano cover) - arquivo local */}
      <AudioEmbed />

      {user.role === 'admin' && (
        <section className="uploader">
          <input type="file" accept="image/*" onChange={e => setFile(e.target.files ? e.target.files[0] : null)} />
          <input placeholder="Legenda..." value={caption} onChange={e => setCaption(e.target.value)} />
          <button onClick={handleAdd} className="btn">Adicionar</button>
        </section>
      )}

      <main className="grid">
        {items.length === 0 && <p className="empty">Nenhuma foto ainda — adicione lembranças!</p>}
        {items.map(it => (
          <article key={it.id} className="card" tabIndex={0}>
            <div className="imgWrap">
              <img src={it.src} alt={it.caption} />
            </div>
            <div className="caption">
              <p>{it.caption}</p>
              <small>por {it.author}</small>
              {user.role === 'admin' && <button onClick={() => handleDelete(it.id)} className="del">Remover</button>}
            </div>
          </article>
        ))}
      </main>
    </div>
  )
}
