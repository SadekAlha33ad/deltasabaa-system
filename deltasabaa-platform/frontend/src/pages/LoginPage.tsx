import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@context/AuthContext'
import { Shield, Eye, EyeOff, AlertTriangle } from 'lucide-react'

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setIsLoading(true)
    try {
      const mockToken = generateMockToken(email)
      login(mockToken)
      navigate('/dashboard')
    } catch { setError('Invalid credentials') }
    finally { setIsLoading(false) }
  }

  return (
    <div className="min-h-screen bg-tactical-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Shield size={48} className="text-tactical-gold mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white tracking-wider">DELTA SABAA</h1>
          <p className="text-xs text-gray-500 mt-2 uppercase tracking-widest">Secure Access Portal</p>
        </div>
        <div className="tactical-card">
          {error && (
            <div className="mb-4 bg-tactical-alert/10 border border-tactical-alert/50 rounded-lg p-3 flex items-center gap-2">
              <AlertTriangle size={14} className="text-tactical-alert" /><span className="text-xs text-tactical-alert">{error}</span>
            </div>)}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] text-gray-500 uppercase tracking-wider mb-1.5">Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="operator@deltasabaa.org" className="tactical-input w-full" required />
            </div>
            <div>
              <label className="block text-[10px] text-gray-500 uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••••" className="tactical-input w-full pr-10" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">{showPassword ? <EyeOff size={14} /> : <Eye size={14} />}</button>
              </div>
            </div>
            <button type="submit" disabled={isLoading} className="tactical-btn-primary w-full mt-2">{isLoading ? 'Authenticating...' : 'Access System'}</button>
          </form>
        </div>
        <p className="text-center text-[10px] text-gray-600 mt-6">Zero-Trust Security Architecture · v2.0.0</p>
      </div>
    </div>
  )
}

function generateMockToken(email: string): string {
  const payload = { sub: 'user-001', email, name: email.split('@')[0], role: 'System Administrator',
    permissions: ['deployments:read', 'deployments:modify', 'weapons:read', 'weapons:dispatch', 'personnel:read', 'personnel:modify', 'contracts:read', 'contracts:modify', 'reports:generate', 'admin:system', 'forms:read', 'forms:admin', 'forms:review'],
    exp: Math.floor(Date.now() / 1000) + 3600, iat: Math.floor(Date.now() / 1000) }
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = btoa(JSON.stringify(payload))
  return `${header}.${body}.mock-signature`
}
