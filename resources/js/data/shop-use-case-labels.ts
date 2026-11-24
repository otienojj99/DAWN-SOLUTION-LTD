/**
 * Which audiences each demo product is labelled for (product id → use cases).
 * In your backend this is a many-to-many (`product_use_case` pivot) and each
 * product arrives with `useCases: ['business', 'education']`. A product can
 * appear on several pages. The five ids match the utility-bar links.
 */
export type UseCaseId = 'business' | 'enterprise' | 'education' | 'gaming' | 'lifestyle';

export const useCaseLabels: Record<string, UseCaseId[]> = {
    // Dell laptops
    'dell-latitude-5440': ['business', 'enterprise'],
    'dell-latitude-7440': ['enterprise', 'business'],
    'dell-latitude-3440': ['business', 'education'],
    'dell-xps-13': ['lifestyle', 'business'],
    'dell-xps-15': ['lifestyle'],
    'dell-vostro-3550': ['business'],
    'dell-vostro-3510': ['business', 'education'],
    'dell-vostro-5640': ['business'],
    'dell-inspiron-15-3520': ['education', 'lifestyle'],
    'dell-chromebook-3110': ['education'],
    // Lenovo
    'lenovo-thinkpad-e14': ['business', 'enterprise'],
    'lenovo-thinkpad-t14': ['enterprise', 'business'],
    'lenovo-thinkpad-x1': ['enterprise', 'lifestyle'],
    'lenovo-ideapad-slim-3': ['education', 'lifestyle'],
    'lenovo-ideapad-5': ['lifestyle', 'education'],
    'lenovo-legion-5': ['gaming'],
    // HP
    'hp-elitebook-840-g10': ['enterprise', 'business'],
    'hp-probook-450-g10': ['business'],
    'hp-pavilion-gaming-15': ['gaming'],
    'hp-pavilion-15': ['education', 'lifestyle'],
    // ASUS
    'asus-vivobook-15': ['education', 'lifestyle'],
    'asus-vivobook-pro-16': ['lifestyle', 'business'],
    'asus-zenbook-14-oled': ['lifestyle'],
    'asus-rog-strix-g16': ['gaming'],
    // Desktops
    'dell-optiplex-7010': ['business', 'enterprise'],
    'hp-prodesk-400-g9': ['business', 'education'],
    'custom-gaming-pc-4070': ['gaming'],
    'custom-workstation': ['enterprise'],
    'dell-inspiron-aio-24': ['lifestyle', 'business'],
    'hp-aio-24': ['lifestyle', 'education'],
    // Monitors
    'dell-ultrasharp-27-4k': ['business', 'lifestyle'],
    'dell-p2423': ['business', 'education'],
    'msi-optix-g27': ['gaming'],
    // Servers and networking
    'dell-poweredge-t340': ['enterprise'],
    'dell-poweredge-r250': ['enterprise'],
    'hp-proliant-ml30': ['enterprise', 'business'],
    'hp-proliant-dl380': ['enterprise'],
    'apc-smart-ups-1500': ['enterprise', 'business'],
    'tplink-omada-sg3428': ['enterprise', 'business'],
    'cisco-cbs350-24': ['enterprise'],
    'ubiquiti-unifi-u6': ['enterprise', 'business', 'education'],
    // Accessories
    'logitech-mx-master-3s': ['business', 'lifestyle'],
    'logitech-mk540': ['business', 'education'],
    'logitech-k380': ['education', 'lifestyle'],
    'jabra-evolve2-65': ['business', 'enterprise'],
    'logitech-c920': ['business', 'education', 'lifestyle'],
    'jbl-quantum-100': ['gaming'],
    'targus-backpack-15': ['education', 'lifestyle', 'business'],
    'apc-back-ups-650': ['business', 'education'],
};
