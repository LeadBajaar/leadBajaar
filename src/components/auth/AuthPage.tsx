'use client'

import { useState } from 'react'
import { AuthShell } from './AuthShell'
import { SignInForm } from './SignInForm'
import { SignUpForm } from './SignUpForm'

type Tab = 'signup' | 'signin'

/** Sign up and sign in on one page: switching tabs swaps the form without loading a new page. */
export function AuthPage({ initial }: { initial: Tab }) {
  const [tab, setTab] = useState<Tab>(initial)

  const change = (next: Tab) => {
    if (next === tab) return
    setTab(next)
    // Keep the address bar honest without navigating.
    window.history.replaceState(null, '', next === 'signup' ? '/register' : '/signin')
  }

  return (
    <AuthShell tab={tab} onTab={change}>
      {tab === 'signup'
        ? <SignUpForm onSwitch={() => change('signin')} />
        : <SignInForm onSwitch={() => change('signup')} />}
    </AuthShell>
  )
}
