import type {Metadata} from "next";
import {Inter} from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import {Toaster} from "@/components/ui/sonner";
import QueryProvider from "@/providers/QueryProvider";
import React from "react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "Surreal Recipes",
    description: "The best recipes on SurrealDB",
};

export default function RootLayout({ children, }: {
    children: React.ReactNode;
}) {
    return (
        <html lang="uk" suppressHydrationWarning>
            <body className={inter.className} suppressHydrationWarning>
                <QueryProvider>
                    <Navbar />
                    <main className="container mx-auto px-4">
                        {children}
                    </main>
                    <Toaster />
                </QueryProvider>
            </body>
        </html>
    );
}