import { AlertCircle, Loader2 } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { AppLink } from '../AppLink';
import type { FormErrors } from '@/lib/entity-forms';

interface Props {
    label: string;
    errors: FormErrors;
    /** Human name of the field for an error key, shown in the summary. */
    fieldLabel: (key: string) => string;
    onJump: (key: string) => void;
    saved?: string;
    dirty: boolean;
    processing: null | 'save' | 'another';
    submitLabel: string;
    anotherLabel?: string;
    cancelHref: string;
    onSubmit: (mode: 'save' | 'another') => void;
    children: ReactNode;
}

/** Save buttons at the top and in a sticky bottom bar, an error summary, and the unsaved-changes note. */
export function FormFrame({ label, errors, fieldLabel, onJump, saved, dirty, processing, submitLabel, anotherLabel, cancelHref, onSubmit, children }: Props) {
    const keys = Object.keys(errors).filter((k) => errors[k]);
    const busy = processing !== null;

    const buttons = (
        <>
            <AppLink href={cancelHref} className="rounded-lg px-4 py-2.5 text-[13px] font-bold text-[#5B6470] hover:bg-[#F4F6F9]">Cancel</AppLink>
            {anotherLabel && (
                <button type="button" disabled={busy} onClick={() => onSubmit('another')} className="inline-flex items-center gap-2 rounded-lg border border-[#325A96] bg-white px-4 py-2.5 text-[13px] font-bold text-[#325A96] hover:bg-[#EAF0F9] disabled:cursor-not-allowed disabled:opacity-60">
                    {processing === 'another' && <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
                    {anotherLabel}
                </button>
            )}
            <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-[#325A96] px-5 py-2.5 text-[13px] font-bold text-white hover:bg-[#152B4D] disabled:cursor-not-allowed disabled:opacity-60">
                {processing === 'save' && <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
                {submitLabel}
            </button>
        </>
    );

    return (
        <form noValidate aria-label={label} onSubmit={(e: FormEvent) => { e.preventDefault(); onSubmit('save'); }}>
            <div className="mb-5 flex flex-wrap items-center justify-end gap-2" data-testid="top-actions">{buttons}</div>
            <p className="sr-only" role="status" aria-live="polite">{saved}</p>
            {saved && <div className="mb-5 rounded-lg border border-[#B7E4C7] bg-[#EAF8EF] px-4 py-3 text-[13.5px] font-semibold text-[#1B6B3A]">{saved}</div>}
            {keys.length > 0 && (
                <div role="alert" className="mb-5 flex gap-3 rounded-xl border border-[#F3B6B6] bg-[#FFF5F5] p-4">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#C0292B]" aria-hidden="true" />
                    <div className="min-w-0">
                        <p className="text-[14px] font-extrabold text-[#8F1D1F]">Please fix {keys.length === 1 ? '1 problem' : `${keys.length} problems`} before saving</p>
                        <ul className="mt-1.5 space-y-0.5 text-[13px] text-[#8F1D1F]">
                            {keys.map((k) => (
                                <li key={k}><button type="button" onClick={() => onJump(k)} className="text-left hover:underline">{errors[k]} <span className="text-[#B05A5C]">({fieldLabel(k)})</span></button></li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
            <div className="mx-auto max-w-4xl space-y-5">{children}</div>
            <div className="sticky bottom-3 z-20 mx-auto mt-6 flex max-w-4xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4E7EC] bg-white/95 px-4 py-3 shadow-[0_8px_30px_rgba(21,43,77,0.14)] backdrop-blur sm:px-5">
                <p className="text-[12.5px] text-[#5B6470]" aria-live="polite">
                    {dirty ? <span className="inline-flex items-center gap-1.5 font-semibold text-[#8A6100]"><span className="h-2 w-2 rounded-full bg-[#FAB40A]" aria-hidden="true" />Unsaved changes</span> : 'No changes yet'}
                </p>
                <div className="flex flex-wrap items-center gap-2">{buttons}</div>
            </div>
        </form>
    );
}
