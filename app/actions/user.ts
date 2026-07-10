"use server";

import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export async function checkUserOnboarding() {
  const { userId } = await auth();
  if (!userId) return false;

  const user = await prisma.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) {
    redirect("/onboarding");
  }

  return true;
}

export async function completeOnboarding(topics: string[]) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  await prisma.user.upsert({
    where: { clerkUserId: userId },
    update: { topicsOfInterest: topics },
    create: { clerkUserId: userId, topicsOfInterest: topics },
  });

  redirect("/");
}
