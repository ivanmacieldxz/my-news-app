import { User } from "../entities/User";

export interface UserRepository {
  findByClerkId(clerkId: string): Promise<User | null>;
  saveTopics(clerkId: string, topics: string[]): Promise<User>;
}
