import type { LucideIcon } from 'lucide-react';


export type UseCase = {
    id: number;
    title: string;
    description: string | null;
    ctaLabel: string;
    href: string;
    image: string | null;
    imageAlt: string | null;
    icon: LucideIcon | null;      // ← LucideIcon, not string
    color: string | null;
    itemCount?: number;
};


export interface UseCaseBenefit {
    icon: LucideIcon;
    title: string;
    text: string;
}

/** Everything a use-case landing page (/business, /gaming...) shows above and below its product list. */
export interface UseCasePageContent {
    /** Matches the `useCases` label on products, and the page's URL: `/${id}`. */
    id: string;
    /** Name used in the header, breadcrumb and tab title, e.g. "For Business". */
    title: string;
    eyebrow: string;
    /** Big headline. Wrap words in the accent with `accent`. */
    headline: string;
    /** Part of the headline shown in gold. Must appear in `headline`. */
    accent: string;
    intro: string;
    image: string;
    imageAlt: string;
    icon: LucideIcon;
    /** Three short promises under the intro. */
    highlights: string[];
    benefitsTitle: string;
    benefits: UseCaseBenefit[];
    /** "Business products" heading above the list. */
    shopHeading: string;
    shopDescription: string;
    /** Pre-filled WhatsApp text for the closing call to action. */
    whatsappMessage: string;
    closingTitle: string;
    closingText: string;
}


