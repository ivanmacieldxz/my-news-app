import { ProfileClient } from "./ProfileClient";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function ProfilePage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/");
  }

  return (
    <div className="container mx-auto p-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Mi Perfil</h1>
        <p className="text-muted-foreground">
          Administra tu cuenta y tus tópicos de interés.
        </p>
      </div>

      <ProfileClient />
    </div>
  );
}
