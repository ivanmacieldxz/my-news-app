import { checkUserOnboarding } from "@/app/actions/user";
import { auth } from "@clerk/nextjs/server";
import { FeedClient } from "@/components/feed/FeedClient";

export default async function Home() {
  const { userId } = await auth();
  if (userId) {
    await checkUserOnboarding();
  }

  return (
    <div className="container mx-auto p-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Descubre el Mundo</h1>
        <p className="text-muted-foreground">
          Tu dosis diaria de noticias importantes, personalizadas para ti.
        </p>
      </div>

      <FeedClient key={userId ?? "guest"} isLoggedIn={!!userId} />
    </div>
  );
}
