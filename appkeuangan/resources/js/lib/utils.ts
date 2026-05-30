import { InertiaLinkProps } from '@inertiajs/react';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}
export function formatCurrency(amount: number | string) {
    if (amount === undefined || amount === null) return 'Rp 0';
    
    const value = typeof amount === 'string' ? parseFloat(amount) : amount;
    
    // Ensure we use dot as thousand separator. 
    // id-ID should do this, but we force it just in case of environment fallback.
    return 'Rp ' + new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value).replace(/,/g, '.');
}
