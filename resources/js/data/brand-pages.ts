/**
 * Optional one-line intro per brand page (key = brand id). Brands without an
 * entry get a generic line. Your backend can send this with the brand record.
 */
export const brandTaglines: Record<string, string> = {
    hp: 'Business laptops, desktops and servers from HP, covered by warranty.',
    dell: 'Latitude, Vostro, XPS and PowerEdge: Dell hardware for work, study and the data room.',
    lenovo: 'ThinkPad reliability and IdeaPad value, plus Legion for gaming.',
    asus: 'Vivobook, Zenbook and ROG: everyday to extreme performance from ASUS.',
    logitech: 'Mice, keyboards, webcams and headsets that make every desk better.',
};

export const defaultBrandTagline = (name: string) => `Genuine ${name} products from an authorised reseller, with warranty and local support.`;
