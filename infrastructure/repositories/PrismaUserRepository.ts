import { User } from "@/domain/entities/User";
import { UserRepository } from "@/domain/repositories/UserRepository";
import prisma from "@/lib/prisma";

export class PrismaUserRepository implements UserRepository {
  async findByClerkId(clerkId: string): Promise<User | null> {
    const user = await prisma.user.findUnique({
      where: { clerkUserId: clerkId },
    });

    if (!user) return null;

    return {
      id: user.id,
      clerkUserId: user.clerkUserId,
      topicsOfInterest: user.topicsOfInterest,
    };
  }

  async saveTopics(clerkId: string, topics: string[]): Promise<User> {
    const user = await prisma.user.upsert({
      where: { clerkUserId: clerkId },
      update: { topicsOfInterest: topics },
      create: { clerkUserId: clerkId, topicsOfInterest: topics },
    });

    return {
      id: user.id,
      clerkUserId: user.clerkUserId,
      topicsOfInterest: user.topicsOfInterest,
    };
  }
}
