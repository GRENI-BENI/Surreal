'use client'
import Link from 'next/link';
import {useAuthStore} from '@/store/useAuthStore';
import {Button} from '@/components/ui/button';
import {UserIcon, UtensilsCrossed} from 'lucide-react';
import {usePathname} from "next/navigation";

export default function Navbar() {
    const { user, logout } = useAuthStore();
    const pathname = usePathname();

    return (
        <nav className="border-b bg-white">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <Link href="/" className="flex items-center gap-2 font-bold text-xl">
                    <UtensilsCrossed className="text-orange-500" />
                    <span>Surreal Recipes</span>
                </Link>

                <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                    {user ? (
                        <>
                            <Link href="/profile">
                                <Button
                                    variant={pathname === '/profile' ? "secondary" : "ghost"}
                                    className="flex items-center gap-2 px-2 sm:px-4"
                                >
                                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-600">
                                        <UserIcon size={18} />
                                    </div>
                                    <span className="hidden sm:inline font-medium">{user.name}</span>
                                </Button>
                            </Link>

                            <Button variant="outline" size="sm" onClick={logout} className="hidden sm:flex">
                                Logout
                            </Button>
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