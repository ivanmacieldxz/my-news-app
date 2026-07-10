
import { checkUserOnboarding } from "@/app/actions/user";
import { auth } from "@clerk/nextjs/server";

export default async function Home() {
  const { userId } = await auth();
  if (userId) {
    await checkUserOnboarding();
  }

  return (
    <div className="container mx-auto p-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight mb-4">Descubre el Mundo</h1>
      <p className="text-muted-foreground mb-8">
        Tu dosis diaria de noticias importantes, personalizadas para ti.
      </p>
      
      <div className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
        El Feed Principal de Noticias estará disponible próximamente (Fase 4).
      </div>
    </div>
  );
}
