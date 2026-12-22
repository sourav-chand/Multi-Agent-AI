import React, { useEffect, useState, lazy, Suspense } from 'react'
import { signInWithPopup } from 'firebase/auth'
import { auth, googleProvider } from '../utils/firebase.js'
import api from "../utils/axios.js"
import getCurrentUser from '../features/getCurrentUser.js'
import { useDispatch, useSelector } from 'react-redux'
import { setUserdata } from './redux/userSlice.js'
import CustomCursor from './components/CustomCursor.jsx'

const LandingPage = lazy(() => import('./pages/LandingPage.jsx'))
const Workspace = lazy(() => import('./pages/Workspace.jsx'))

const BootLoader = () => (
  <div className="min-h-screen bg-[#07090f] flex items-center justify-center text-white">
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-2 border-violet-500/20" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-violet-400 animate-spin" />
        <div className="absolute inset-2 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-white">
            <path d="M13 2L4 14h7l-1 8 10-12h-7z" fill="currentColor" />
          </svg>
        </div>
      </div>
      <p className="text-[13px] text-[#8a95a8] font-medium tracking-wide">Loading…</p>
    </div>
  </div>
)

const App = () => {
  const dispatch = useDispatch()
  const { userData } = useSelector(state => state.user)
  const [authChecked, setAuthChecked] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  useEffect(() => {
    const getUser = async () => {
      try {
        const data = await getCurrentUser()
        if (data) dispatch(setUserdata(data))
      } finally {
        setAuthChecked(true)
      }
    }
    getUser()
  }, [dispatch])

  const handleLogin = async (token) => {
    const response = await api.post("/api/auth/login", { token })
    dispatch(setUserdata(response.data))
  }

  const googleLogin = async () => {
    if (loggingIn) return
    setLoginError('')
    setLoggingIn(true)
    try {
      const data = await signInWithPopup(auth, googleProvider)
      const token = await data.user.getIdToken()
      await handleLogin(token)
    } catch (error) {
      console.log("LOGIN ERROR:", error)
      const message = error?.response?.data?.message || error?.message || "Login failed. Please try again."
      if (error?.code !== 'auth/popup-closed-by-user' && error?.code !== 'auth/cancelled-popup-request') {
        setLoginError(message)
      }
    } finally {
      setLoggingIn(false)
    }
  }

  return (
    <>
      <CustomCursor />
      {!authChecked ? <BootLoader /> : (
        <Suspense fallback={<BootLoader />}>
      {userData ? (
        <Workspace />
      ) : (
        <>
          <LandingPage onGetStarted={googleLogin} onLogin={googleLogin} />
          {loggingIn && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
              <div className="glass-strong rounded-2xl px-6 py-5 flex items-center gap-4 shadow-2xl">
                <div className="w-5 h-5 rounded-full border-2 border-violet-400/30 border-t-violet-400 animate-spin" />
                <span className="text-[14px] text-[#e8ecf6] font-medium">Signing you in…</span>
              </div>
            </div>
          )}
          {loginError && (
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] max-w-[90vw]">
              <div className="bg-[#2a1518] border border-red-400/30 text-red-200 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-4">
                <span className="text-[13px]">{loginError}</span>
                <button onClick={() => setLoginError('')} className="text-red-300 hover:text-white bg-transparent border-none cursor-pointer text-lg leading-none">×</button>
              </div>
            </div>
          )}
        </>
      )}
        </Suspense>
      )}
    </>
  )
}

export default App
