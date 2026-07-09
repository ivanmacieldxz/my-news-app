import { SignInButton, SignUpButton, Show, UserButton } from '@clerk/nextjs'
import Link from 'next/link'

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-black font-sans text-black dark:text-zinc-50">
      <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
        <h1 className="text-xl font-bold tracking-tight">My News Feed 📰</h1>
        <div className="flex items-center gap-4">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="text-sm font-medium hover:underline">Iniciar Sesión</button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="text-sm font-medium bg-black text-white dark:bg-white dark:text-black px-4 py-2 rounded-full">
                Registrarse
              </button>
            </SignUpButton>
          </Show>
          <Show when="signed-in">
            <UserButton />
          </Show>
        </div>
      </header>
      
      <main className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <h2 className="text-4xl font-semibold mb-4">Bienvenido a tu feed de noticias</h2>
        <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-8 max-w-xl">
          Descubre las últimas noticias del mundo. Inicia sesión para guardar tus favoritos y personalizar tus tópicos de interés.
        </p>
        
        <Show when="signed-in">
          <Link href="/feed" className="bg-blue-600 text-white px-6 py-3 rounded-full font-medium hover:bg-blue-700 transition-colors">
            Ir a mi Feed
          </Link>
        </Show>
        <Show when="signed-out">
          <p className="text-sm text-zinc-500">Regístrate para obtener una experiencia completa.</p>
        </Show>
      </main>
    </div>
  );
}
