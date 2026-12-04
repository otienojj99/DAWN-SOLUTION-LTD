import { useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useClickOutside } from '@/hooks/useClickOutside';

interface DropdownProps {
    label: string;
    trigger: ReactNode;
    triggerClassName?: string;
    panelClassName?: string;
    children: (close: () => void) => ReactNode;
}

/** Click-to-open panel for the top bar (notifications, account). Escape and outside click close it; Escape returns focus to the button. */
export function Dropdown({ label, trigger, triggerClassName = '', panelClassName = '', children }: DropdownProps) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const id = useId();
    useClickOutside(rootRef, () => setOpen(false), open);

    return (
        <div
            ref={rootRef}
            className="relative"
            onKeyDown={(e) => {
                if (e.key === 'Escape' && open) {
                    setOpen(false);
                    buttonRef.current?.focus();
                }
            }}
        >
            <button ref={buttonRef} type="button" aria-label={label} aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen((v) => !v)} className={triggerClassName}>
                {trigger}
            </button>
            {open && (
                <div id={id} role="dialog" aria-label={label} className={`absolute right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-[#E4E7EC] bg-white shadow-[0_18px_40px_rgba(21,43,77,0.18)] ${panelClassName}`}>
                    {children(() => setOpen(false))}
                </div>
            )}
        </div>
    );
}
