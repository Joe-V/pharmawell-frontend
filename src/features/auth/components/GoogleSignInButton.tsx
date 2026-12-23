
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
        className="flex h-11 min-h-11 w-full items-center justify-center overflow-hidden rounded-xl"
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
                setClientError(
                  'No Google credential token received.'
                )
                return
              }

              googleMutation.mutate(
                credentialResponse.credential
              )
            }}
            onError={() => {
              setClientError('Google sign-in failed.')
            }}
          />
        )}
      </div>
    </div>
  )
}
