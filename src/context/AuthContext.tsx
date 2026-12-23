import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AuthContext, type AuthContextValue } from '@/context/authContextDef'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import type { StaffRole, StaffSession } from '@/types'

const PREVIEW_AUTH_KEY = 'dentelia_preview_staff'

function readPreviewSession(): StaffSession | null {
  if (typeof window === 'undefined' || isSupabaseConfigured) return null
  try {
    const raw = window.localStorage.getItem(PREVIEW_AUTH_KEY)
    if (!raw) return null
    return JSON.parse(raw) as StaffSession
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StaffSession | null>(() => readPreviewSession())
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)

  useEffect(() => {
    if (!supabase) return
    let mounted = true

    const hydrate = async () => {
      const { data } = await supabase!.auth.getSession()
      if (!mounted) return
      if (data.session?.user) {
        const { data: profile } = await supabase!
          .from('profiles')
          .select('full_name, role')
          .eq('id', data.session.user.id)
          .single()
        if (mounted && profile) {
          setSession({
            userId: data.session.user.id,
            email: data.session.user.email ?? '',
            fullName: profile.full_name as string,
            role: profile.role as StaffRole,
            mode: 'supabase',
          })
        } else if (mounted) {
          setSession(null)
        }
      } else {
        setSession(null)
      }
      setLoading(false)
    }

    void hydrate()

    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      void hydrate()
    })

    return () => {
      mounted = false
      sub.subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      return { ok: false, error: 'Supabase not configured' }
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error || !data.user) {
      return { ok: false, error: error?.message ?? 'Auth failed' }
    }
    const { data: profile, error: profErr } = await supabase
      .from('profiles')
      .select('full_name, role')
      .eq('id', data.user.id)
      .single()
    if (profErr || !profile) {
      await supabase.auth.signOut()
      return { ok: false, error: 'Unauthorized staff account' }
    }
    setSession({
      userId: data.user.id,
      email: data.user.email ?? email,
      fullName: profile.full_name as string,
      role: profile.role as StaffRole,
      mode: 'supabase',
    })
    return { ok: true }
  }, [])

  const enterPreviewSession = useCallback(() => {
    if (isSupabaseConfigured) return
    const preview: StaffSession = {
      userId: 'preview-admin',
      email: 'preview@local',
      fullName: 'Administrateur (aperçu)',
      role: 'admin',
      mode: 'preview',
    }
    try {
      window.localStorage.setItem(PREVIEW_AUTH_KEY, JSON.stringify(preview))
    } catch {
      // ignore
    }
    setSession(preview)
  }, [])

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut()
    } else {
      try {
        window.localStorage.removeItem(PREVIEW_AUTH_KEY)
      } catch {
        // ignore
      }
    }
    setSession(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      loading,
      isPreviewAuth: !isSupabaseConfigured,
      signIn,
      enterPreviewSession,
      signOut,
    }),
    [session, loading, signIn, enterPreviewSession, signOut]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

