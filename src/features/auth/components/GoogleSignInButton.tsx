
import { useState } from 'react'
import { GoogleLogin } from '@react-oauth/google'
import { useMutation } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth.ts'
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
  const navigate = useNavigate()
  const location = useLocation()

  const [clientError, setClientError] = useState('')

  const googleClientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim()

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
        <div className="rounded-xl border border-destructive-border bg-destructive-soft px-4 py-2.5 text-xs font-medium text-destructive-soft-foreground">
          {errorMessage}
        </div>
      )}

      {googleMutation.isPending ? (
        <div className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border text-sm">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          Signing in with Google...
        </div>
      ) : (
        <div className="flex w-full justify-center">
          <GoogleLogin
            type="standard"
            theme="filled_black"
            size="large"
            shape="rectangular"
            text="continue_with"
            logo_alignment="left"
            width="300"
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
              setClientError(
                'Google sign-in popup was cancelled or failed.'
              )
            }}
          />
        </div>
      )}
    </div>
  )
}
