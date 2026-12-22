import { ProfileCard } from '../../components/profile/ProfileCard.tsx'
import { ListChecks } from 'lucide-react'
import { Link } from 'react-router'

export function ProfilePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        to="/medication-lists"
        className="mb-5 inline-flex items-center gap-2 rounded-xl border border-primary/40 bg-card px-4 py-2.5 text-sm font-bold text-primary transition-colors hover:bg-primary-soft"
      >
        <ListChecks className="h-4 w-4" />
        My Medication Lists
      </Link>
      <ProfileCard
        heading="My Profile"
        subheading="Your PharmaWell customer account details."
      />
    </div>
  )
}
