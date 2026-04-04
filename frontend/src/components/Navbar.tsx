'use client'
import Link from 'next/link';
import {useAuthStore} from '@/store/useAuthStore';
import {Button} from '@/components/ui/button';
import {UtensilsCrossed} from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useAuthStore();

    return (
        <nav className="border-b bg-white">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <Link href="/" className="flex items-center gap-2 font-bold text-xl">
                    <UtensilsCrossed className="text-orange-500" />
                    <span>Surreal Recipes</span>
                </Link>

                <div className="flex items-center gap-4">
                    {user ? (
                        <>
                            <span className="text-sm text-muted-foreground">Hello, {user.name}</span>
                            <Button variant="outline" size="sm" onClick={logout}>Logout</Button>
                        </>
                    ) : (
                        <Link href="/login">
                            <Button size="sm">Login</Button>
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}