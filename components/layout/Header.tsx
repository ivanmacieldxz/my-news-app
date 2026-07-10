import Link from 'next/link';
import { ThemeToggle } from '@/components/theme-toggle';
import { UserButton, SignInButton } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';
import { Newspaper } from 'lucide-react';
import { Button } from '@/components/ui/button';

export async function Header() {
  const { userId } = await auth();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center px-4 justify-between">
        <Link href="/" className="flex items-center space-x-2">
          <Newspaper className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg hidden sm:inline-block tracking-tight">
            My News Feed
          </span>
        </Link>
        <div className="flex items-center space-x-4">
          <ThemeToggle />
          {userId ? (
            <div className="flex items-center space-x-4">
              <Link href="/profile" className="text-sm font-medium hover:underline">
                Mi Perfil
              </Link>
              <UserButton />
            </div>
          ) : (
            <SignInButton mode="modal">
              <Button variant="default" size="sm" className="rounded-full">Ingresar</Button>
            </SignInButton>
          )}
        </div>
      </div>
    </header>
  );
}
