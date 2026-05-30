import { Head } from '@inertiajs/react'
import { useState } from 'react'

import AppLayout from '@/layouts/app-layout'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { User } from './components/columns'
import { DataTable } from './components/data-table'
import AddUserModal from './components/add-user-modal'
import Heading from '@/components/heading'
import { router } from '@inertiajs/react'


interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedData<T> {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    next_page_url: string | null;
    prev_page_url: string | null;
    first_page_url: string | null;
    last_page_url: string | null;
}

interface IndexProps {
    users: PaginatedData<User>
    trash: PaginatedData<User>
    tab: string
    activeStatusCounts: { aktif: number; nonaktif: number }
    trashStatusCounts: { aktif: number; nonaktif: number }
    authUserId: number
    roles: { id: number; name: string }[]
    sort?: string
    direction?: 'asc' | 'desc'
}

export default function Index({
    users,
    trash,
    roles,
    tab = 'active',
    activeStatusCounts,
    trashStatusCounts,
    authUserId,
    sort,
    direction
}: IndexProps) {
    const [openAddUser, setOpenAddUser] = useState(false)

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Pengguna', href: '/users' },
            ]}
        >
            <Head title="Users" />

            <div className="px-4 py-6 md:px-8">
                <Heading
                    title="Pengguna"
                    description="Manajemen pengguna sistem"
                />

                <Tabs
                    defaultValue={tab}
                    className="w-full space-y-4"
                    onValueChange={(value) => {
                        const params = new URLSearchParams(window.location.search);
                        params.set('tab', value);
                        params.delete('page'); // Reset page when switching tabs
                        router.get(route('users'), Object.fromEntries(params.entries()), {
                            preserveState: true,
                            replace: true
                        });
                    }}
                >
                {/* <TabsList className="bg-muted/50 p-1">
                    <TabsTrigger value="active" className="text-xs font-medium px-4">
                        Aktif ({users.total})
                    </TabsTrigger>
                    <TabsTrigger value="trash" className="text-xs font-medium px-4">
                        Terhapus ({trash.total})
                    </TabsTrigger>
                </TabsList> 
                */}
                
                    <TabsContent value="active" className="space-y-4">
                        <DataTable
                            data={users.data}
                            pagination={users}
                            showTrashButton={true}
                            authUserId={authUserId}
                            roles={roles}
                            statusCounts={activeStatusCounts}
                            activeTab="active"
                            currentSort={sort}
                            currentDirection={direction}
                        />
                    </TabsContent>

                    <TabsContent value="trash" className="space-y-4">
                        <DataTable
                            data={trash.data}
                            pagination={trash}
                            authUserId={authUserId}
                            roles={roles}
                            statusCounts={trashStatusCounts}
                            activeTab="trash"
                            currentSort={sort}
                            currentDirection={direction}
                        />
                    </TabsContent>
                </Tabs>
            </div>

            {/* MODAL */}
            <AddUserModal
                open={openAddUser}
                onClose={() => setOpenAddUser(false)}
                roles={roles}
            />
        </AppLayout>
    )
}
