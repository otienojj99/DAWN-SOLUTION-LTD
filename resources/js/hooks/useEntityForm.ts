import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormErrors } from '@/lib/entity-forms';

interface Options<T> {
    initial: () => T;
    validate: (data: T) => FormErrors;
    payload: (data: T) => Record<string, unknown>;
    action: string;
    method?: 'post' | 'put' | 'patch';
    previewOnly?: boolean;
    /** Called before the form is reset after "save and add another". */
    onReset?: (data: T) => void;
}

/**
 * State, validation, dirty tracking, leave warning and posting for the simple admin forms
 * (brand, category). Server errors from Inertia's `errors` bag are shown next to the fields.
 */
export function useEntityForm<T extends object>({ initial, validate, payload, action, method, previewOnly = false, onReset }: Options<T>) {
    const [data, setData] = useState<T>(initial);
    const [clientErrors, setClientErrors] = useState<FormErrors>({});
    const [serverErrors, setServerErrors] = useState<FormErrors>({});
    const [processing, setProcessing] = useState<null | 'save' | 'another'>(null);
    const [saved, setSaved] = useState('');
    const [formKey, setFormKey] = useState(0);
    const submitting = useRef(false);
    const start = useRef(JSON.stringify(initial(), replacer));

    const set = useCallback((patch: Partial<T>) => {
        setData((d) => ({ ...d, ...patch }));
        setClientErrors((e) => (Object.keys(e).length ? {} : e));
        setServerErrors((e) => (Object.keys(e).length ? {} : e));
    }, []);

    const dirty = JSON.stringify(data, replacer) !== start.current;
    const dirtyRef = useRef(dirty);
    dirtyRef.current = dirty;

    useEffect(() => {
        const unload = (e: BeforeUnloadEvent) => { if (dirtyRef.current && !submitting.current) { e.preventDefault(); e.returnValue = ''; } };
        window.addEventListener('beforeunload', unload);
        const off = router.on('before', (event) => {
            if (dirtyRef.current && !submitting.current && !window.confirm('You have unsaved changes. Leave this page?')) event.preventDefault();
        });
        return () => { window.removeEventListener('beforeunload', unload); if (typeof off === 'function') off(); };
    }, []);

    const errors: FormErrors = { ...serverErrors, ...clientErrors };

    function focusField(key: string) {
        requestAnimationFrame(() => {
            const el = document.getElementById(`pf-${key}`);
            if (el && !(el as HTMLInputElement).hidden && el.getAttribute('type') !== 'file') el.focus();
            else el?.closest('section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }
    const firstKey = (errs: FormErrors, order: string[]) => order.find((k) => errs[k]) ?? Object.keys(errs)[0];

    function submit(mode: 'save' | 'another', order: string[]) {
        if (processing) return;
        setSaved('');
        const found = validate(data);
        setClientErrors(found);
        const first = firstKey(found, order);
        if (first) return focusField(first);

        if (previewOnly) {
            if (mode === 'another') {
                onReset?.(data);
                const fresh = initial();
                start.current = JSON.stringify(fresh, replacer);
                setData(fresh);
                setFormKey((k) => k + 1);
                setSaved('Preview saved locally. You can add another; nothing was sent to the server.');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                start.current = JSON.stringify(data, replacer);
                setSaved('Preview saved locally. Nothing was sent to the server.');
            }
            return;
        }

        setProcessing(mode);
        submitting.current = true;
        router.post(action, { 
            ...(method && method !== 'post' ? { _method: method.toUpperCase() } : {}),
            ...payload(data), 
            redirect_to: mode === 'another' ? 'create' : 'index' } as never, {
            forceFormData: true,
            preserveScroll: true,
            onError: (errs: Record<string, string>) => {
                setServerErrors(errs);
                const k = firstKey(errs, order);
                if (k) focusField(k);
            },
            onSuccess: () => {
                if (mode === 'another') {
                    onReset?.(data);
                    const fresh = initial();
                    start.current = JSON.stringify(fresh, replacer);
                    setData(fresh);
                    setFormKey((k) => k + 1);
                    setSaved('Saved. You can add another.');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            },
            onFinish: () => { setProcessing(null); submitting.current = false; },
        });
    }

    return { data, set, errors, processing, saved, formKey, dirty, submit, focusField };
}

/** Files are compared by name and size so a chosen image counts as a change. */
function replacer(_key: string, value: unknown) {
    if (typeof File !== 'undefined' && value instanceof File) return `file:${value.name}:${value.size}`;
    if (value && typeof value === 'object' && 'file' in (value as object) && 'preview' in (value as object)) return `file:${(value as { file: File }).file.name}`;
    return value;
}
