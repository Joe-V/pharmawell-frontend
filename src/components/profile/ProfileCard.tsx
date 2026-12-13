import { useQuery } from '@tanstack/react-query'
import {
  AlertCircle,
  BadgeCheck,
  Calendar,
  Hash,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
  Shield,
  User,
} from 'lucide-react'
import { authApi } from '../../features/auth/api/authApi.ts'
import { useAuth } from '../../features/auth/hooks/useAuth.ts'
import { getInitials } from '../../lib/formatters.ts'
import { queryKeys } from '../../lib/queryKeys.ts'
import { ApiException } from '../../types/api.ts'
import { Button } from '../ui/Button.tsx'

function formatDate(isoDate?: string): string {
  if (!isoDate) return '—'
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

function formatMonthYear(isoDate?: string): string {
  if (!isoDate) return 'Recent member'
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return 'Recent member'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
  }).format(date)
}

type ReadOnlyFieldProps = {
  label: string
  value: string
  icon: React.ReactNode
}

function ReadOnlyField({ label, value, icon }: ReadOnlyFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <div className="flex items-center gap-2.5 rounded-xl border border-border bg-read-only px-3.5 py-2.5 text-sm font-medium text-read-only-foreground">
        <span className="text-muted-foreground shrink-0">{icon}</span>
        <span className="truncate">{value || '—'}</span>
      </div>
    </div>
  )
}

type ProfileCardProps = {
  heading?: string
  subheading?: string
}

export function ProfileCard({
  heading = 'My Profile',
  subheading = 'View your PharmaWell account details and role permissions.',
}: ProfileCardProps) {
  const { user: sessionUser, logout } = useAuth()

  const profileQuery = useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: () => authApi.getMe(),
  })

  const profile = profileQuery.data ?? sessionUser
  const errorMessage =
    profileQuery.error instanceof ApiException
      ? profileQuery.error.message
      : profileQuery.error
        ? 'Could not refresh profile details.'
        : null

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Account
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            {heading}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{subheading}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            isLoading={profileQuery.isFetching}
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={() => profileQuery.refetch()}
          >
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<LogOut className="h-4 w-4" />}
            onClick={() => void logout()}
          >
            Logout
          </Button>
        </div>
      </div>

      {errorMessage ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-destructive-border bg-destructive-soft px-4 py-3 text-sm text-destructive-soft-foreground">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => profileQuery.refetch()}
          >
            Retry
          </Button>
        </div>
      ) : null}

      {/* Main Profile Card */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        {/* Top Hero Banner */}
        <div className="flex flex-col gap-4 border-b border-border bg-linear-to-r from-hero-start to-hero-end px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-border bg-avatar text-xl font-extrabold text-avatar-foreground shadow-xs">
              {getInitials(profile?.fullName)}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-foreground">
                  {profile?.fullName || 'PharmaWell User'}
                </h2>
                <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
                  {profile?.role || 'User'}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Member since {formatMonthYear(profile?.createdAt)}
              </p>
            </div>
          </div>

          <div>
            {profile?.isEmailVerified ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success-soft-foreground">
                <BadgeCheck className="h-4 w-4" />
                Verified Email
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-3 py-1 text-xs font-semibold text-warning-soft-foreground">
                <AlertCircle className="h-4 w-4" />
                Email Unverified
              </span>
            )}
          </div>
        </div>

        {/* Account Details Grid */}
        <div className="space-y-6 p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <User className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-bold text-foreground">
                Personal Information
              </h3>
              <p className="text-xs text-muted-foreground">
                Read-only account details synced from your profile.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ReadOnlyField
              label="Full Name"
              value={profile?.fullName ?? '—'}
              icon={<User className="h-4 w-4" />}
            />
            <ReadOnlyField
              label="Email Address"
              value={profile?.email ?? '—'}
              icon={<Mail className="h-4 w-4" />}
            />
            <ReadOnlyField
              label="Phone Number"
              value={profile?.phoneNumber ?? '—'}
              icon={<Phone className="h-4 w-4" />}
            />
            <ReadOnlyField
              label="Account Role"
              value={profile?.role ?? '—'}
              icon={<Shield className="h-4 w-4" />}
            />
            <ReadOnlyField
              label="Joined Date"
              value={formatDate(profile?.createdAt)}
              icon={<Calendar className="h-4 w-4" />}
            />
            <ReadOnlyField
              label="User ID"
              value={profile?.userId ?? '—'}
              icon={<Hash className="h-4 w-4" />}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
