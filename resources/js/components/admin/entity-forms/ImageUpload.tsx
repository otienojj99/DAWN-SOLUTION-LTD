import { ImagePlus, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Field } from '../product-form/controls';
import { MAX_UPLOAD_BYTES, UPLOAD_TYPES } from '../../../lib/entity-forms';
import type { UploadedImage } from '../../../lib/entity-forms';

interface Props {
    label: string;
    name: string;
    value: UploadedImage | null;
    onChange: (image: UploadedImage | null) => void;
    hint?: string;
    /** Shape of the preview box. */
    shape?: 'wide' | 'square' | 'circle' | 'logo';
    error?: string;
}

const BOX: Record<NonNullable<Props['shape']>, string> = {
    wide: 'aspect-[16/6] w-full rounded-xl',
    square: 'aspect-square w-40 rounded-xl',
    circle: 'aspect-square w-40 rounded-full',
    logo: 'aspect-[3/2] w-56 max-w-full rounded-xl',
};

/** One image: drop or choose, preview box, replace and remove. Checks type and size straight away. */
export function ImageUpload({ label, name, value, onChange, hint, shape = 'wide', error }: Props) {
    const input = useRef<HTMLInputElement>(null);
    const [over, setOver] = useState(false);
    const [problem, setProblem] = useState('');
    const latest = useRef(value);
    latest.current = value;
    useEffect(() => () => { if (latest.current) URL.revokeObjectURL(latest.current.preview); }, []);

    function take(file?: File) {
        if (!file) return;
        if (!UPLOAD_TYPES.includes(file.type)) return setProblem('Use a PNG, SVG, JPG or WebP image.');
        if (file.size > MAX_UPLOAD_BYTES) return setProblem('The image is larger than 2 MB.');
        setProblem('');
        if (value && value.preview.startsWith('blob:')) URL.revokeObjectURL(value.preview);
        onChange({ file, preview: URL.createObjectURL(file) });
    }
    function clear() {
        if (value && value.preview.startsWith('blob:')) URL.revokeObjectURL(value.preview);
        setProblem('');
        onChange(null);
    }

    useEffect(() => () => {
        const p = latest.current?.preview;
        if (p && p.startsWith('blob:')) URL.revokeObjectURL(p);
    }, []);

    return (
        <Field label={label} name={name} hint={hint} error={problem || error}>
            {({ id }) => (
                <div>
                    <div
                        onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setOver(true); } }}
                        onDragLeave={() => setOver(false)}
                        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}
                        className={`relative flex items-center justify-center overflow-hidden border-2 border-dashed transition-colors motion-reduce:transition-none ${BOX[shape]} ${over ? 'border-[#325A96] bg-[#EAF0F9]' : 'border-[#D5DAE1] bg-[#FAFBFC]'} ${value ? 'border-solid bg-[linear-gradient(45deg,#f1f3f6_25%,transparent_25%,transparent_75%,#f1f3f6_75%),linear-gradient(45deg,#f1f3f6_25%,transparent_25%,transparent_75%,#f1f3f6_75%)] bg-[length:16px_16px] bg-[position:0_0,8px_8px]' : ''}`}
                    >
                        {value ? (
                            <img src={value.preview} alt={`${label} preview`} className={`h-full w-full ${shape === 'logo' ? 'object-contain p-3' : 'object-cover'}`} />
                        ) : (
                            <button type="button" onClick={() => input.current?.click()} className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-3 text-center text-[12.5px] text-[#5B6470] hover:text-[#325A96]">
                                <ImagePlus className="h-6 w-6" aria-hidden="true" />
                                <span className="font-bold">Drop an image or click to choose</span>
                                <span>PNG, SVG, JPG or WebP, up to 2 MB</span>
                            </button>
                        )}
                    </div>
                    <input ref={input} id={id} type="file" accept={UPLOAD_TYPES.join(',')} hidden onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} />
                    {value && (
                        <div className="mt-2 flex items-center gap-2">
                            <button type="button" onClick={() => input.current?.click()} className="rounded-md border border-[#D5DAE1] px-3 py-1.5 text-[12.5px] font-bold text-[#152B4D] hover:bg-[#F4F6F9]">Replace</button>
                            <button type="button" onClick={clear} className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[12.5px] font-bold text-[#C0292B] hover:bg-[#FDECEC]"><Trash2 className="h-3.5 w-3.5" aria-hidden="true" />Remove</button>
                           <span className="truncate text-[12px] text-[#5B6470]">
                                {value.file ? value.file.name : 'Current image'}
                            </span>
                        </div>
                    )}
                </div>
            )}
        </Field>
    );
}
