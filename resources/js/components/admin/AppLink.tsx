import { Link } from '@inertiajs/react';
import type { MouseEvent, MouseEventHandler, ReactNode } from 'react';

interface AppLinkProps {
    href: string;
    children: ReactNode;
    className?: string;
    rel?: string;
    target?: string;
    title?: string;
    onClick?: MouseEventHandler<HTMLAnchorElement>;
}

/**
 * Link used across the admin. Inside the app it is Inertia's <Link>, so moving
 * between admin pages swaps the page without a full browser reload (the sidebar,
 * scroll position of the layout and open menus survive). Links that open in a new
 * tab or leave the admin (the storefront) stay normal anchors.
 */
export function AppLink({ href, target, children, onClick, ...rest }: AppLinkProps) {
    if (target === '_blank' || /^(https?:)?\/\//.test(href)) {
        return (
            <a href={href} target={target} onClick={onClick} {...rest}>
                {children}
            </a>
        );
    }
    return (
        <Link
            href={href}
            {...rest}
            onClick={onClick ? (event) => onClick(event as MouseEvent<HTMLAnchorElement>) : undefined}
        >
            {children}
        </Link>
    );
}
