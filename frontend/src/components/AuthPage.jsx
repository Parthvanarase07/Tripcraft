import { useState } from 'react'
import { Compass, Eye, EyeOff, LoaderCircle, MapPin, Sparkles } from 'lucide-react'

export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const response = await fetch(`/api/auth/${mode === 'login' ? 'login' : 'register'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode === 'login' ? { email, password } : { name, email, password }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.message || 'Unable to sign in. Please try again.')
      localStorage.setItem('tripcraft_token', data.token)
      localStorage.setItem('tripcraft_user', JSON.stringify(data.user))
      onAuthenticated(data)
    } catch (err) {
      setError(err.message || 'Could not connect to TripCraft.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-900">
      <div className="grid min-h-screen lg:grid-cols-2">
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="flex items-center gap-3 text-xl font-extrabold"><span className="rounded-xl bg-white/10 p-3"><Compass size={24}/></span> TripCraft</div>
          <div className="relative z-10 max-w-lg">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs"><Sparkles size={14}/> YOUR NEXT ADVENTURE STARTS HERE</span>
            <h1 className="mt-6 text-5xl font-bold leading-tight">Plan less.<br/><span className="text-indigo-300">Explore more.</span></h1>
            <p className="mt-5 leading-7 text-indigo-100">Organize your trips, create AI-powered itineraries, and keep every travel idea in one place.</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-indigo-200"><MapPin size={16}/> Made for curious travellers</div>
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full border-[45px] border-white/10"/>
        </section>
        <section className="flex items-center justify-center bg-slate-50 px-5 py-12">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 text-xl font-extrabold lg:hidden"><span className="rounded-xl bg-indigo-600 p-3 text-white"><Compass size={22}/></span> TripCraft</div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">{mode === 'login' ? 'Welcome back' : 'Start your journey'}</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">{mode === 'login' ? 'Sign in to TripCraft' : 'Create your account'}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{mode === 'login' ? 'Your trips and saved itineraries are waiting for you.' : 'Save your travel plans and build your next adventure.'}</p>
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              {mode === 'register' && <label className="block text-sm font-medium text-slate-700">Full name<input required autoComplete="name" value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" placeholder="Your name"/></label>}
              <label className="block text-sm font-medium text-slate-700">Email address<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" placeholder="you@example.com"/></label>
              <label className="block text-sm font-medium text-slate-700">Password<div className="relative mt-2"><input required minLength={8} type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={e=>setPassword(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100" placeholder="At least 8 characters"/><button type="button" onClick={()=>setShowPassword(v=>!v)} className="absolute right-3 top-3 text-slate-400" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}</button></div></label>
              {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
              <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3.5 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60">{busy && <LoaderCircle className="animate-spin" size={18}/>} {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
            </form>
            <p className="mt-6 text-center text-sm text-slate-500">{mode === 'login' ? "Don't have an account?" : 'Already have an account?'} <button onClick={()=>{setMode(mode === 'login' ? 'register' : 'login');setError('')}} className="font-semibold text-indigo-600 hover:text-indigo-800">{mode === 'login' ? 'Create account' : 'Sign in'}</button></p>
            <p className="mt-8 text-center text-xs leading-5 text-slate-400">Your password is securely hashed on the server. Never share your password with anyone.</p>
          </div>
        </section>
      </div>
    </div>
  )
}
