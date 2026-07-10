import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { OnboardingForm } from "./OnboardingForm";
import prisma from "@/lib/prisma";

export default async function OnboardingPage() {
  const { userId } = await auth();
  if (!userId) redirect("/");

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (user) {
    redirect("/"); // already onboarded
  }

  return (
    <div className="container mx-auto flex h-[calc(100vh-4rem)] items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8 rounded-lg border bg-card p-6 shadow-md">
        <div className="text-center">
          <h2 className="text-2xl font-bold">¡Bienvenido a My News Feed!</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Elige los temas que te interesan para personalizar tu feed.
          </p>
        </div>
        <OnboardingForm />
      </div>
    </div>
  );
}
