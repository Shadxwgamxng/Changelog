import { requireCan } from "@/lib/auth";
import { getProfile } from "@/server/profile";
import { ProfileCard } from "@/components/features/profile-view";

export const metadata = { title: "Mein Profil" };

export default async function MyProfilePage() {
  const me = await requireCan("profile.view");
  const p = await getProfile(me, me.id);
  if (!p) {
    return <p className="text-muted">Trainer und Admins haben kein Spielerprofil. Die Profile der Spieler findest du in der Rangliste.</p>;
  }
  return <ProfileCard p={p} />;
}
