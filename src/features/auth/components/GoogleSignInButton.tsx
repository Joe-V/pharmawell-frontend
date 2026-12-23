
import { useEffect, useRef, useState } from 'react'
import { GoogleLogin } from '@react-oauth/google'
import { useMutation } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth.ts'
import { useTheme } from '../../../hooks/useTheme.ts'
import { ApiException } from '../../../types/api'
import {
  getDefaultRouteForRole,
  isCustomerRole,
} from '../types/auth.ts'

type LocationState = {
  from?: { pathname?: string }
}

export function GoogleSignInButton() {
  const { googleLogin } = useAuth()
  const { theme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()

  const [clientError, setClientError] = useState('')
  const [buttonWidth, setButtonWidth] = useState(300)

  const containerRef = useRef<HTMLDivElement>(null)

  const googleClientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim()

  useEffect(() => {
    const container = containerRef.current

    if (!container) return

    const observer = new ResizeObserver(([entry]) => {
      const width = Math.floor(entry.contentRect.width)

      if (width > 0) {
        setButtonWidth(Math.min(width, 400))
      }
    })

    observer.observe(container)

    return () => observer.disconnect()
  }, [])

  const googleMutation = useMutation({
    mutationFn: (idToken: string) =>
      googleLogin({ idToken }),

    onSuccess: (auth) => {
      const fromPath = (
        location.state as LocationState | null
      )?.from?.pathname

      if (fromPath && isCustomerRole(auth.user.role)) {
        navigate(fromPath, { replace: true })
        return
      }

      navigate(
        getDefaultRouteForRole(auth.user.role),
        { replace: true }
      )
    },
  })

  const errorMessage =
    clientError ||
    (googleMutation.error instanceof ApiException
      ? googleMutation.error.message
      : googleMutation.error
        ? 'Google sign-in failed. Please try again.'
        : '')

  if (!googleClientId) {
    return (
      <div className="rounded-xl border border-info-border bg-info-soft px-4 py-2.5 text-xs font-medium text-info-soft-foreground">
        Google Sign-In is not configured.
      </div>
    )
  }

  return (
    <div className="w-full space-y-2">
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-destructive-border bg-destructive-soft px-4 py-2.5 text-xs font-medium text-destructive-soft-foreground"
        >
          {errorMessage}
        </div>
      )}

      <div
        ref={containerRef}
        className="relative flex h-11 min-h-11 w-full items-center justify-center"
      >
        {googleMutation.isPending ? (
          <div
            role="status"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border text-sm"
          >
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Signing in with Google...
          </div>
        ) : (
          <>
            <div
              aria-hidden="true"
              className="flex h-11 w-full max-w-100 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground shadow-xs"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
                <path fill="#4285F4" d="M21.35 12.23c0-.72-.06-1.25-.2-1.8H12v3.41h5.37a4.59 4.59 0 0 1-1.99 3.01v2.5h3.22c1.89-1.74 2.75-4.3 2.75-7.12Z" />
                <path fill="#34A853" d="M12 21.75c2.7 0 4.96-.89 6.61-2.4l-3.22-2.5c-.89.6-2.02 1.03-3.39 1.03-2.61 0-4.82-1.76-5.62-4.13H3.05v2.58A9.98 9.98 0 0 0 12 21.75Z" />
                <path fill="#FBBC05" d="M6.38 13.75A6 6 0 0 1 6.06 12c0-.61.11-1.2.32-1.75V7.67H3.05A9.98 9.98 0 0 0 2 12c0 1.61.38 3.13 1.05 4.33l3.33-2.58Z" />
                <path fill="#EA4335" d="M12 6.12c1.47 0 2.79.5 3.83 1.49l2.87-2.87C16.95 3.13 14.7 2.25 12 2.25a9.98 9.98 0 0 0-8.95 5.42l3.33 2.58C7.18 7.88 9.39 6.12 12 6.12Z" />
              </svg>
              Continue with Google
            </div>

            <div className="absolute inset-0 z-10 flex items-center justify-center opacity-0">
              <GoogleLogin
                key={theme}
                type="standard"
                theme={theme === 'dark' ? 'filled_black' : 'outline'}
                size="large"
                shape="pill"
                text="continue_with"
                logo_alignment="left"
                width={String(buttonWidth)}
                onSuccess={(credentialResponse) => {
                  setClientError('')

                  if (!credentialResponse.credential) {
                    setClientError('No Google credential token received.')
                    return
                  }

                  googleMutation.mutate(credentialResponse.credential)
                }}
                onError={() => {
                  setClientError('Google sign-in failed.')
                }}
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
