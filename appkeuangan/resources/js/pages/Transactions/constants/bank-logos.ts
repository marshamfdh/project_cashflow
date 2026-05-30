export type BankLogo = {
    id: string;
    name: string;
    logo: string;
};

export const BANKS: BankLogo[] = [
    { id: 'bca', name: 'BCA', logo: 'https://upload.wikimedia.org/wikipedia/commons/5/5c/Bank_Central_Asia.svg' },
    { id: 'mandiri', name: 'Mandiri', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/ad/Bank_Mandiri_logo_2016.svg' },
    { id: 'bni', name: 'BNI', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/f0/Bank_Negara_Indonesia_logo_%282004%29.svg' },
    { id: 'bri', name: 'BRI', logo: 'https://upload.wikimedia.org/wikipedia/commons/6/68/BANK_BRI_logo.svg' },
    { id: 'bsi', name: 'BSI', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a0/Bank_Syariah_Indonesia.svg' },
    { id: 'cimb', name: 'CIMB Niaga', logo: 'https://upload.wikimedia.org/wikipedia/commons/3/38/CIMB_Niaga_logo.svg' },
    { id: 'danamon', name: 'Danamon', logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Danamon.svg' },
    { id: 'permata', name: 'Permata', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/ff/Permata_Bank_%282024%29.svg' },
    { id: 'btn', name: 'BTN', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fd/Bank_BTN_logo.svg' },
    { id: 'maybank', name: 'Maybank', logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b2/BII_2003.svg' },
    { id: 'panin', name: 'Panin', logo: 'https://upload.wikimedia.org/wikipedia/commons/c/c9/Logo_Panin_Bank.svg' },
    { id: 'sinarmas', name: 'Sinarmas', logo: 'https://upload.wikimedia.org/wikipedia/id/0/07/Bank_Sinarmas.png' },
    { id: 'ocbc', name: 'OCBC NISP', logo: 'https://upload.wikimedia.org/wikipedia/commons/1/1d/Logo-ocbc.svg' },
    { id: 'jago', name: 'Bank Jago', logo: 'https://upload.wikimedia.org/wikipedia/commons/c/c0/Logo-jago.svg' },
    { id: 'jenius', name: 'Jenius (BTPN)', logo: 'https://upload.wikimedia.org/wikipedia/commons/6/64/Logo_of_Bank_BTPN.svg' },
    
    // E-Wallets
    { id: 'dana', name: 'DANA', logo: 'https://upload.wikimedia.org/wikipedia/commons/7/72/Logo_dana_blue.svg' },
    { id: 'gopay', name: 'GoPay', logo: 'https://upload.wikimedia.org/wikipedia/commons/8/86/Gopay_logo.svg' },
    { id: 'ovo', name: 'OVO', logo: 'https://upload.wikimedia.org/wikipedia/commons/e/eb/Logo_ovo_purple.svg' },
    { id: 'linkaja', name: 'LinkAja', logo: 'https://upload.wikimedia.org/wikipedia/commons/8/85/LinkAja.svg' },
    { id: 'shopeepay', name: 'ShopeePay', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Shopee.svg' },
];

export function getBankLogo(id?: string): string | null {
    if (!id) return null;
    return BANKS.find(b => b.id === id)?.logo || null;
}
