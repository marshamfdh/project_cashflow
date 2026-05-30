import { usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';

export function usePermissions() {
    const { auth } = usePage<SharedData>().props;

    const hasPermission = (permission: string | undefined) => {
        if (!permission) return true;
        if (!auth.permissions) return false;
        return auth.permissions.includes(permission);
    };

    return { hasPermission, permissions: auth.permissions || [] };
}
