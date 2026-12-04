import { useEffect, useRef, useState, type FocusEvent } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { heroContentFor } from '@/lib/hero';
import type { HeroProduct } from '@/types/hero';
import { HeroSlide } from './HeroSlide';
import { CarouselArrows } from './CarouselArrows';
import { CarouselDots } from './CarouselDots';

const AUTOPLAY_MS = 6000;

interface HeroSectionProps {
    products: HeroProduct[];
}

export function HeroSection({ products }: HeroSectionProps) {
    const [activeIndex, setActiveIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const resetSignalRef = useRef(0);
    const [resetSignal, setResetSignal] = useState(0);
    const prefersReducedMotion = usePrefersReducedMotion();
    const shouldAutoplay = !paused && !prefersReducedMotion && products.length > 1;

    useEffect(() => {
        if (!shouldAutoplay) return;
        const id = setInterval(() => {
            setActiveIndex((i) => (i + 1) % products.length);
        }, AUTOPLAY_MS);
        return () => clearInterval(id);
    }, [shouldAutoplay, resetSignal, products.length]);

    function goTo(index: number) {
        setActiveIndex(index);
        resetSignalRef.current += 1;
        setResetSignal(resetSignalRef.current);
    }

    function next() {
        goTo((activeIndex + 1) % products.length);
    }

    function prev() {
        goTo((activeIndex - 1 + products.length) % products.length);
    }

    function handleBlur(event: FocusEvent<HTMLDivElement>) {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setPaused(false);
        }
    }

    if (products.length === 0) return null;

    return (
        <section
            className="relative isolate h-[560px] overflow-hidden bg-gradient-to-br from-[#152B4D] via-[#1D3A64] to-[#325A96] md:h-[600px]"
            role="region"
            aria-roledescription="carousel"
            aria-label="Featured products"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={handleBlur}
        >
            <div className="pointer-events-none absolute -right-24 -top-40 h-[620px] w-[620px] rounded-full bg-[#4A78C4]/25 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute right-[22%] top-0 h-full w-[220px] -skew-x-[12deg] bg-[#FAB40A]/[0.06]" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/15 to-transparent" aria-hidden="true" />

            <div className="relative h-full w-full">
                {products.map((product, index) => {
                    const content = heroContentFor(product);
                    return (
                        <HeroSlide
                            key={product.id}
                            slide={{ id: `slide-${product.id}`, ...content }}
                            product={product}
                            active={index === activeIndex}
                        />
                    );
                })}
            </div>

            {products.length > 1 && (
                <>
                    <CarouselArrows onPrev={prev} onNext={next} />
                    <CarouselDots
                        count={products.length}
                        activeIndex={activeIndex}
                        onSelect={goTo}
                        autoplayDuration={AUTOPLAY_MS}
                        paused={!shouldAutoplay}
                    />
                </>
            )}
        </section>
    );
}