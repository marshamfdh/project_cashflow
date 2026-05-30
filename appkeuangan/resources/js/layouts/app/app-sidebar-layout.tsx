import { type PropsWithChildren, useEffect, useRef } from 'react'
import { usePage } from '@inertiajs/react'
import { toast, Toaster } from 'sonner'

import { AppContent } from '@/components/app-content'
import { AppShell } from '@/components/app-shell'
import { AppSidebar } from '@/components/app-sidebar'
import { AppSidebarHeader } from '@/components/app-sidebar-header'
import { type BreadcrumbItem } from '@/types'

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: PropsWithChildren<{ breadcrumbs?: BreadcrumbItem[] }>) {

    const { flash } = usePage().props as any
    const shownToastRef = useRef<string | null>(null)

    useEffect(() => {
        // Use timestamp to identify unique flash events
        const flashId = flash?.timestamp?.toString()

        if (flashId && flashId !== shownToastRef.current) {
            if (flash?.error) toast.error(flash.error)
            if (flash?.success) toast.success(flash.success)
            shownToastRef.current = flashId
        }
    }, [flash])

    return (
        <>
            <AppShell variant="sidebar">
                <AppSidebar />

                {/* WRAPPER KANAN */}
                <div className="flex flex-1 flex-col">

                    {/* HEADER — STICKY */}
                    <AppSidebarHeader breadcrumbs={breadcrumbs} />

                    {/* CONTENT — SCROLL */}
                    <AppContent
                        variant="sidebar"
                        className="flex-1 overflow-auto overflow-x-hidden"
                    >
                        {children}
                    </AppContent>

                </div>
            </AppShell>

            <Toaster position="top-right" richColors />
        </>
    )
}
