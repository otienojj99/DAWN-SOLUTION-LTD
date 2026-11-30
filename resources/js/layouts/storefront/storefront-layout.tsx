import type { ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/header/Header';

interface StorefrontLayoutProps {
    children: ReactNode;
}

export function StorefrontLayout({ children }: StorefrontLayoutProps) {
    return (
        <div className="flex min-h-screen flex-col bg-background">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
        </div>
    );
}