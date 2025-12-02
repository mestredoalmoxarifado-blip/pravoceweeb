'use client'
import React from 'react'

function genPw(n = 12) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()'
  let s = ''
  for (let i = 0; i < n; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return s
}

export default function Login({ onLogin }: { onLogin: (u: any) => void }) {
  const [user, setUser] = React.useState('')
  const [pass, setPass] = React.useState('')
  const [mode, setMode] = React.useState<'login'|'register'>('login')
  const [regUser, setRegUser] = React.useState('')
  const [regPass, setRegPass] = React.useState('')
  const [notice, setNotice] = React.useState('')

  React.useEffect(() => {
    const existing = localStorage.getItem('pv_users')
    if (!existing) {
      const aethonPwFromEnv = (typeof process !== 'undefined' && (process.env && (process.env as any).NEXT_PUBLIC_AETHON_PW)) || undefined
      const aethonPw = aethonPwFromEnv && aethonPwFromEnv !== 'REPLACE_ME' ? aethonPwFromEnv : genPw(14)
      const base = [
        { user: 'guest', pass: 'guest123', role: 'viewer' },
        { user: 'aethon', pass: aethonPw, role: 'admin' }
      ]
      localStorage.setItem('pv_users', JSON.stringify(base))
      localStorage.setItem('pv_aethon_pw_visible', aethonPw)
      setNotice('Usuário admin "aethon" criado com senha: ' + aethonPw + ' (salva localmente).')
    } else {
      try {
        const users = JSON.parse(existing)
        if (!users.find((u: any) => u.user === 'aethon')) {
          const aethonPw = genPw(14)
          users.push({ user: 'aethon', pass: aethonPw, role: 'admin' })
          localStorage.setItem('pv_users', JSON.stringify(users))
          localStorage.setItem('pv_aethon_pw_visible', aethonPw)
          setNotice('Usuário admin "aethon" criado com senha: ' + aethonPw + ' (salva localmente).')
        }
      } catch (e) {
        // ignore
      }
    }
  }, [])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    const users = JSON.parse(localStorage.getItem('pv_users') || '[]')
    const found = users.find((u: any) => u.user === user && u.pass === pass)
    if (found) {
      const payload = { user: found.user, role: found.role }
      localStorage.setItem('pv_auth', JSON.stringify(payload))
      onLogin(payload)
    } else {
      alert('Credenciais inválidas')
    }
  }

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    if (!regUser || !regPass) return alert('Preencha usuário e senha')
    const users = JSON.parse(localStorage.getItem('pv_users') || '[]')
    if (users.find((u: any) => u.user === regUser)) return alert('Usuário já existe')
    users.push({ user: regUser, pass: regPass, role: 'viewer' })
    localStorage.setItem('pv_users', JSON.stringify(users))
    setNotice('Usuário criado com sucesso. Agora faça login.')
    setMode('login')
  }

  const showAethonPw = () => {
    const v = localStorage.getItem('pv_aethon_pw_visible')
    if (v) alert('Senha aethon (local): ' + v)
    else alert('Senha aethon não encontrada localmente. Se estiver em Vercel defina NEXT_PUBLIC_AETHON_PW no painel de ambiente.')
  }

  return (
    <div className="login-root">
      <div className="login-card">
        <img src="/pngpv.png" alt="logo" className="logo" />
        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="login-form">
            <label>Usuário<input value={user} onChange={e => setUser(e.target.value)} /></label>
            <label>Senha<input type="password" value={pass} onChange={e => setPass(e.target.value)} /></label>
            <div style={{display:'flex',gap:8,alignItems:'center',justifyContent:'center'}}>
              <button type="submit" className="btn">Entrar</button>
              <button type="button" className="btn" onClick={() => setMode('register')}>Cadastrar</button>
            </div>
            <div style={{marginTop:8}}>
              <button type="button" onClick={showAethonPw} className="linkBtn">Mostrar senha aethon</button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="login-form">
            <label>Novo usuário<input value={regUser} onChange={e => setRegUser(e.target.value)} /></label>
            <label>Senha<input type="password" value={regPass} onChange={e => setRegPass(e.target.value)} /></label>
            <div style={{display:'flex',gap:8,alignItems:'center',justifyContent:'center'}}>
              <button type="submit" className="btn">Criar</button>
              <button type="button" className="btn" onClick={() => setMode('login')}>Voltar</button>
            </div>
          </form>
        )}

        {notice && <p style={{marginTop:10,fontSize:13,color:'#333'}}>{notice}</p>}
        <p className="hint">Somente alguns usuários podem adicionar/alterar fotos e legendas.</p>
      </div>
    </div>
  )
}
