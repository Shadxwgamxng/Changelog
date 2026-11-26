import { notFound } from "next/navigation";
import { requireCan } from "@/lib/auth";
import { getProfile } from "@/server/profile";
import { ProfileCard } from "@/components/features/profile-view";

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireCan("profile.view");
  const { id } = await params;
  const p = await getProfile(me, id);
  if (!p) notFound();
  return <ProfileCard p={p} />;
}
