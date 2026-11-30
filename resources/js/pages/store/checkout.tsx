import { Head, Link } from '@inertiajs/react';
import { StorefrontLayout } from '@/layouts/storefront/storefront-layout';
import { WhatsAppIcon } from '@/components/chat/WhatsAppIcon';
import { commerceCopy } from '@/data/commerce';
import { formatPrice } from '@/lib/format';
import { whatsappUrl } from '@/lib/whatsapp';
import { useCart } from '@/store/cart';

export default function Checkout() {
    const cart = useCart();
    const confirmationMessage =
        'Hello Dawn Solutions, I have paid via PayBill 7659071, Account DSL. My M-Pesa transaction code is: [enter transaction code]. Amount paid: [enter amount].';

    return (
        <>
            <Head title="Checkout — Dawn Solutions" />
            <main className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 md:py-14">
                <header className="mb-8">
                    <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[0.16em] text-[#325A96]">
                        Dawn Solutions · Secure payment
                    </p>
                    <h1 className="text-[28px] font-extrabold text-[#152B4D] md:text-[34px]">
                        Complete your payment
                    </h1>
                    <p className="mt-2 max-w-2xl text-[14px] leading-6 text-[#5B6470]">
                        Pay for your order using M-Pesa PayBill, then send us your
                        transaction details on WhatsApp so we can confirm it.
                    </p>
                </header>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                    <section
                        aria-labelledby="mpesa-payment-heading"
                        className="overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-[0_12px_36px_rgba(21,43,77,0.08)]"
                    >
                        <div className="bg-[#152B4D] px-6 py-7 text-white sm:px-8">
                            <span className="mb-4 inline-flex items-center rounded-full bg-[#1E9E5A] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.12em]">
                                M-Pesa available
                            </span>
                            <h2 id="mpesa-payment-heading" className="text-[21px] font-extrabold sm:text-[24px]">
                                Pay via M-Pesa PayBill
                            </h2>
                            <p className="mt-1 text-[13px] text-white/75">
                                Use these details in your M-Pesa menu.
                            </p>
                        </div>

                        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-8">
                            <div className="rounded-xl border border-[#DCE5F2] bg-[#F4F7FC] p-5">
                                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#5B6470]">
                                    PayBill number
                                </p>
                                <p className="mt-2 text-[32px] font-black tracking-[0.06em] text-[#152B4D] sm:text-[36px]">
                                    7659071
                                </p>
                            </div>
                            <div className="rounded-xl border border-[#DCE5F2] bg-[#F4F7FC] p-5">
                                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#5B6470]">
                                    Account number
                                </p>
                                <p className="mt-2 text-[32px] font-black tracking-[0.06em] text-[#152B4D] sm:text-[36px]">
                                    DSL
                                </p>
                            </div>
                            {cart.itemCount > 0 && (
                                <div className="rounded-xl border border-[#F2D98A] bg-[#FFF9E8] p-5 sm:col-span-2">
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#5B6470]">
                                                Items + VAT
                                            </p>
                                            <p className="mt-1 text-[12px] text-[#5B6470]">
                                                Enter this amount when you pay.
                                            </p>
                                        </div>
                                        <p className="text-[24px] font-black text-[#152B4D]">
                                            {formatPrice(cart.totals.subtotal + cart.totals.vat)}
                                        </p>
                                    </div>
                                    <p className="mt-3 border-t border-[#F2D98A] pt-3 text-[12px] leading-5 text-[#5B6470]">
                                        Delivery is separate. {commerceCopy.deliveryNote}
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="border-t border-[#E4E7EC] px-5 py-6 sm:px-8">
                            <h3 className="mb-4 text-[15px] font-extrabold text-[#152B4D]">
                                How to pay
                            </h3>
                            <ol className="space-y-3 text-[13.5px] leading-5 text-[#4B5563]">
                                <li className="flex gap-3">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF0F9] text-[12px] font-extrabold text-[#325A96]">1</span>
                                    <span>Open M-Pesa and choose <strong className="text-[#152B4D]">Lipa na M-Pesa</strong>.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF0F9] text-[12px] font-extrabold text-[#325A96]">2</span>
                                    <span>Select <strong className="text-[#152B4D]">PayBill</strong>, then enter the PayBill and account numbers above.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF0F9] text-[12px] font-extrabold text-[#325A96]">3</span>
                                    <span>Enter the amount shown above, confirm the details, and complete payment.</span>
                                </li>
                            </ol>
                        </div>
                    </section>

                    <aside className="flex flex-col rounded-2xl border border-[#D9EEE2] bg-[#F1FAF5] p-6 sm:p-7">
                        <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#1E9E5A] shadow-sm">
                            <WhatsAppIcon className="h-6 w-6" />
                        </span>
                        <h2 className="text-[19px] font-extrabold text-[#152B4D]">
                            Paid? Send us your details
                        </h2>
                        <p className="mt-2 text-[13.5px] leading-6 text-[#4B5563]">
                            After paying, message us your M-Pesa transaction code
                            and the amount paid. We’ll confirm your payment and
                            help arrange delivery.
                        </p>
                        <a
                            href={whatsappUrl(confirmationMessage)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#1E9E5A] px-4 py-3 text-center text-[13.5px] font-extrabold text-white transition-colors hover:bg-[#178A4D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E9E5A]"
                        >
                            <WhatsAppIcon className="h-5 w-5" />
                            Send payment details
                            <span className="sr-only">(opens in a new tab)</span>
                        </a>
                        <p className="mt-3 text-center text-[11.5px] leading-5 text-[#5B6470]">
                            A message will open with the payment details ready to complete.
                        </p>
                    </aside>
                </div>

                <div className="mt-6">
                    {cart.itemCount > 0 ? (
                        <Link href="/cart" className="text-[13.5px] font-bold text-[#325A96] hover:underline">
                            Back to cart
                        </Link>
                    ) : (
                        <Link href="/shop" className="text-[13.5px] font-bold text-[#325A96] hover:underline">
                            Continue shopping
                        </Link>
                    )}
                </div>
            </main>
        </>
    );
}

Checkout.layout = (page: React.ReactNode) => <StorefrontLayout>{page}</StorefrontLayout>;