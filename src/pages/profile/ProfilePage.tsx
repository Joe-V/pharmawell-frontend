import { ProfileCard } from '../../components/profile/ProfileCard.tsx'

export function ProfilePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <ProfileCard
        heading="My Profile"
        subheading="Your PharmaWell customer account details."
      />
    </div>
  )
}