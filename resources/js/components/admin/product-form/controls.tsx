import { Check, ChevronDown, Search, X } from 'lucide-react';
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { InputHTMLAttributes, KeyboardEvent, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { useClickOutside } from '@/hooks/useClickOutside';

/* Shared look for every control in the admin forms. */
export const inputBase =
    'w-full rounded-lg border bg-white text-[13.5px] text-[#2B2B2B] outline-none transition-colors placeholder:text-[#9AA3AF] focus:border-[#325A96] focus:ring-2 focus:ring-[#325A96]/15 disabled:cursor-not-allowed disabled:bg-[#F4F5F7] disabled:text-[#8A93A3]';
const border = (invalid?: boolean) => (invalid ? 'border-[#E14B4B] focus:border-[#E14B4B] focus:ring-[#E14B4B]/15' : 'border-[#D5DAE1]');

/* ---------- Field wrapper ---------- */

interface FieldProps {
    label: string;
    /** Used for the input id and error/hint ids. */
    name: string;
    required?: boolean;
    hint?: ReactNode;
    error?: string;
    /** Shown on the right of the label, e.g. a character count. */
    aside?: ReactNode;
    className?: string;
    children: (props: { id: string; invalid: boolean; describedBy?: string }) => ReactNode;
}

export function Field({ label, name, required, hint, error, aside, className = '', children }: FieldProps) {
    const id = `pf-${name}`;
    const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;
    return (
        <div className={className}>
            <div className="mb-1.5 flex items-baseline justify-between gap-2">
                <label htmlFor={id} className="text-[13px] font-bold text-[#152B4D]">
                    {label}
                    {required && (
                        <>
                            <span className="ml-0.5 text-[#E14B4B]" aria-hidden="true">*</span>
                            <span className="sr-only"> (required)</span>
                        </>
                    )}
                </label>
                {aside && <span className="text-[11.5px] tabular-nums text-[#8A93A3]">{aside}</span>}
            </div>
            {children({ id, invalid: !!error, describedBy })}
            {hint && !error && (
                <p id={`${id}-hint`} className="mt-1.5 text-[12px] leading-snug text-[#5B6470]">
                    {hint}
                </p>
            )}
            {error && (
                <p id={`${id}-error`} role="alert" className="mt-1.5 text-[12px] font-semibold text-[#C0292B]">
                    {error}
                </p>
            )}
        </div>
    );
}

/* ---------- inputs ---------- */

interface TextProps extends Omit<FieldProps, 'children' | 'aside'>, Omit<InputHTMLAttributes<HTMLInputElement>, 'name' | 'id'> {
    maxLength?: number;
    value: string;
    /** Content inside the input's left edge, e.g. "KSh". */
    prefix?: string;
}

export function TextField({ label, name, required, hint, error, className, maxLength, value, prefix, ...rest }: TextProps) {
    return (
        <Field label={label} name={name} required={required} hint={hint} error={error} className={className} aside={maxLength ? `${value.length}/${maxLength}` : undefined}>
            {({ id, invalid, describedBy }) => (
                <div className="relative">
                    {prefix && <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[12.5px] font-bold text-[#5B6470]">{prefix}</span>}
                    <input id={id} name={name} value={value} maxLength={undefined} aria-invalid={invalid || undefined} aria-describedby={describedBy} aria-required={required || undefined} className={`${inputBase} ${border(invalid)} h-10 ${prefix ? (prefix.length > 2 ? 'pl-[3.1rem]' : 'pl-8') : 'px-3'} pr-3`} {...rest} />
                </div>
            )}
        </Field>
    );
}

export function NumberField(props: TextProps) {
    return <TextField type="number" inputMode="decimal" {...props} />;
}

interface AreaProps extends Omit<FieldProps, 'children' | 'aside'>, Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'name' | 'id'> {
    maxLength?: number;
    value: string;
}

export function TextAreaField({ label, name, required, hint, error, className, maxLength, value, ...rest }: AreaProps) {
    return (
        <Field label={label} name={name} required={required} hint={hint} error={error} className={className} aside={maxLength ? `${value.length}/${maxLength}` : undefined}>
            {({ id, invalid, describedBy }) => <textarea id={id} name={name} value={value} aria-invalid={invalid || undefined} aria-describedby={describedBy} className={`${inputBase} ${border(invalid)} resize-y px-3 py-2.5 leading-relaxed`} {...rest} />}
        </Field>
    );
}

interface SelectProps extends Omit<FieldProps, 'children' | 'aside'>, Omit<SelectHTMLAttributes<HTMLSelectElement>, 'name' | 'id'> {}

export function SelectField({ label, name, required, hint, error, className, children, ...rest }: SelectProps) {
    return (
        <Field label={label} name={name} required={required} hint={hint} error={error} className={className}>
            {({ id, invalid, describedBy }) => (
                <div className="relative">
                    <select id={id} name={name} aria-invalid={invalid || undefined} aria-describedby={describedBy} className={`${inputBase} ${border(invalid)} h-10 appearance-none pl-3 pr-9`} {...rest}>
                        {children}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6470]" aria-hidden="true" />
                </div>
            )}
        </Field>
    );
}

/* ---------- toggle ---------- */

interface ToggleProps {
    label: string;
    description?: string;
    checked: boolean;
    onChange: (value: boolean) => void;
    disabled?: boolean;
}

export function Toggle({ label, description, checked, onChange, disabled }: ToggleProps) {
    const id = useId();
    return (
        <div className="flex items-start justify-between gap-4 rounded-lg border border-[#E4E7EC] bg-[#FAFBFC] px-4 py-3">
            <div className="min-w-0">
                <p id={`${id}-l`} className="text-[13.5px] font-bold text-[#152B4D]">{label}</p>
                {description && <p id={`${id}-d`} className="mt-0.5 text-[12px] leading-snug text-[#5B6470]">{description}</p>}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-labelledby={`${id}-l`}
                aria-describedby={description ? `${id}-d` : undefined}
                disabled={disabled}
                onClick={() => onChange(!checked)}
                className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#325A96] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none ${checked ? 'bg-[#325A96]' : 'bg-[#C8CED8]'}`}
            >
                <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform motion-reduce:transition-none ${checked ? 'translate-x-5' : ''}`} />
            </button>
        </div>
    );
}

/* ---------- section card ---------- */

/** Section id -> displayed number, so hidden sections (variants, bundle) don't leave gaps. */
export const SectionNumbers = createContext<Record<string, number>>({});

export function SectionCard({ id, number, title, description, badge, children }: { id: string; number: number; title: string; description?: string; badge?: ReactNode; children: ReactNode }) {
    const numbers = useContext(SectionNumbers);
    return (
        <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 rounded-2xl border border-[#E4E7EC] bg-white shadow-[0_1px_2px_rgba(21,43,77,0.04)]">
            <header className="flex items-start gap-3.5 border-b border-[#EEF0F4] px-5 py-4 sm:px-6">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF0F9] text-[13px] font-extrabold text-[#325A96]" aria-hidden="true">{numbers[id] ?? number}</span>
                <div className="min-w-0 flex-1">
                    <h2 id={`${id}-title`} className="text-[16px] font-extrabold text-[#152B4D]">{title}</h2>
                    {description && <p className="mt-0.5 text-[12.5px] text-[#5B6470]">{description}</p>}
                </div>
                {badge}
            </header>
            <div className="p-5 sm:p-6">{children}</div>
        </section>
    );
}

/* ---------- searchable select (brand) ---------- */

interface Option {
    id: string;
    label: string;
}

export function SearchableSelect({ label, name, options, value, onChange, hint, error, placeholder = 'Search...', emptyLabel = 'None' }: { label: string; name: string; options: Option[]; value: string; onChange: (id: string) => void; hint?: ReactNode; error?: string; placeholder?: string; emptyLabel?: string }) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(0);
    const rootRef = useRef<HTMLDivElement>(null);
    const listId = `pf-${name}-list`;
    useClickOutside(rootRef, () => setOpen(false), open);

    const selected = options.find((o) => o.id === value);
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
        return [{ id: '', label: emptyLabel }, ...list];
    }, [options, query, emptyLabel]);

    useEffect(() => setActive(0), [query, open]);

    function pick(id: string) {
        onChange(id);
        setOpen(false);
        setQuery('');
    }

    function onKey(e: KeyboardEvent<HTMLInputElement>) {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setOpen(true);
            setActive((i) => Math.min(filtered.length - 1, i + 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((i) => Math.max(0, i - 1));
        } else if (e.key === 'Enter' && open) {
            e.preventDefault();
            pick(filtered[active]?.id ?? '');
        }
    }

    return (
        <Field label={label} name={name} hint={hint} error={error}>
            {({ id, invalid, describedBy }) => (
                <div ref={rootRef} className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A93A3]" aria-hidden="true" />
                    <input
                        id={id}
                        role="combobox"
                        aria-expanded={open}
                        aria-controls={listId}
                        aria-autocomplete="list"
                        aria-activedescendant={open ? `${listId}-${active}` : undefined}
                        aria-invalid={invalid || undefined}
                        aria-describedby={describedBy}
                        autoComplete="off"
                        value={open ? query : selected?.label ?? ''}
                        placeholder={selected ? selected.label : placeholder}
                        onFocus={() => setOpen(true)}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setOpen(true);
                        }}
                        onKeyDown={onKey}
                        className={`${inputBase} ${border(invalid)} h-10 pl-9 pr-9`}
                    />
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6470]" aria-hidden="true" />
                    {open && (
                        <ul id={listId} role="listbox" aria-label={label} className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-[#E4E7EC] bg-white py-1 shadow-[0_14px_30px_rgba(21,43,77,0.16)]">
                            {filtered.map((o, i) => (
                                <li
                                    key={o.id || 'none'}
                                    id={`${listId}-${i}`}
                                    role="option"
                                    aria-selected={o.id === value}
                                    onMouseEnter={() => setActive(i)}
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => pick(o.id)}
                                    className={`flex cursor-pointer items-center justify-between px-3 py-2 text-[13.5px] ${i === active ? 'bg-[#EAF0F9]' : ''} ${o.id === '' ? 'italic text-[#5B6470]' : 'text-[#2B2B2B]'}`}
                                >
                                    {o.label}
                                    {o.id === value && <Check className="h-4 w-4 text-[#325A96]" aria-hidden="true" />}
                                </li>
                            ))}
                            {filtered.length === 1 && query && <li className="px-3 py-2 text-[12.5px] text-[#5B6470]">No match for "{query}".</li>}
                        </ul>
                    )}
                </div>
            )}
        </Field>
    );
}

/* ---------- tag input ---------- */

export function TagInput({ label, name, values, onChange, placeholder, hint, error, small }: { label: string; name: string; values: string[]; onChange: (values: string[]) => void; placeholder?: string; hint?: ReactNode; error?: string; small?: boolean }) {
    const [draft, setDraft] = useState('');

    function commit(raw: string) {
        const items = raw.split(',').map((s) => s.trim()).filter(Boolean);
        if (items.length === 0) return;
        const next = [...values];
        for (const it of items) if (!next.some((v) => v.toLowerCase() === it.toLowerCase())) next.push(it);
        onChange(next);
        setDraft('');
    }

    return (
        <Field label={label} name={name} hint={hint} error={error}>
            {({ id, invalid, describedBy }) => (
                <div className={`flex flex-wrap items-center gap-1.5 rounded-lg border bg-white px-2 py-1.5 focus-within:border-[#325A96] focus-within:ring-2 focus-within:ring-[#325A96]/15 ${border(invalid)}`}>
                    {values.map((v) => (
                        <span key={v} className="inline-flex items-center gap-1 rounded-md bg-[#EAF0F9] py-1 pl-2.5 pr-1 text-[12.5px] font-bold text-[#1E3A66]">
                            {v}
                            <button type="button" onClick={() => onChange(values.filter((x) => x !== v))} aria-label={`Remove ${v}`} className="flex h-5 w-5 items-center justify-center rounded text-[#325A96] hover:bg-[#325A96] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#325A96]">
                                <X className="h-3 w-3" aria-hidden="true" />
                            </button>
                        </span>
                    ))}
                    <input
                        id={id}
                        value={draft}
                        aria-invalid={invalid || undefined}
                        aria-describedby={describedBy}
                        placeholder={values.length === 0 ? placeholder : small ? 'Add...' : 'Add another...'}
                        onChange={(e) => (e.target.value.includes(',') ? commit(e.target.value) : setDraft(e.target.value))}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                commit(draft);
                            } else if (e.key === 'Backspace' && draft === '' && values.length) onChange(values.slice(0, -1));
                        }}
                        onBlur={() => commit(draft)}
                        className="min-w-[110px] flex-1 border-0 bg-transparent px-1.5 py-1 text-[13.5px] outline-none placeholder:text-[#9AA3AF]"
                    />
                </div>
            )}
        </Field>
    );
}
