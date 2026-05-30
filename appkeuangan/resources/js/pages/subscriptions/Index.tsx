import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import SummaryCards from './components/summary-cards';
import SubscriptionTable from './components/subscription-table';
import AddSubscriptionModal from './components/add-subscription-modal';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface SubscriptionsProps {
    subscriptions: any[];
    accounts: any[];
    categories: any[];
    billingCycles: any[];
}

export default function Subscriptions({
    subscriptions,
    accounts,
    categories,
    billingCycles
}: SubscriptionsProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSubscription, setSelectedSubscription] = useState<any | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [subscriptionToDelete, setSubscriptionToDelete] = useState<any | null>(null);
    const [isPayDialogOpen, setIsPayDialogOpen] = useState(false);
    const [subscriptionToPay, setSubscriptionToPay] = useState<any | null>(null);

    const handleAdd = () => {
        setSelectedSubscription(null);
        setIsModalOpen(true);
    };

    const handleEdit = (subscription: any) => {
        setSelectedSubscription(subscription);
        setIsModalOpen(true);
    };

    const handleDeleteRequest = (subscription: any) => {
        setSubscriptionToDelete(subscription);
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = () => {
        if (subscriptionToDelete) {
            router.delete(`/langganan/${subscriptionToDelete.id}`, {
                onSuccess: () => setIsDeleteDialogOpen(false),
            });
        }
    };

    const handlePayRequest = (subscription: any) => {
        setSubscriptionToPay(subscription);
        setIsPayDialogOpen(true);
    };

    const confirmPay = () => {
        if (subscriptionToPay) {
            router.post(`/langganan/${subscriptionToPay.id}/pay`, {}, {
                preserveScroll: true,
                onSuccess: () => setIsPayDialogOpen(false),
            });
        }
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Langganan', href: '/langganan' },
            ]}
        >
            <Head title="Langganan" />

            <div className="flex h-full flex-1 flex-col overflow-x-auto p-4 lg:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <Heading
                        title="Langganan"
                        description="Manajemen pengeluaran rutin Anda secara otomatis"
                    />
                </div>

                <SummaryCards subscriptions={subscriptions} />

                <div className="flex flex-col gap-3 mt-8">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold tracking-tight">Daftar Langganan</h2>
                    </div>
                    <SubscriptionTable
                        subscriptions={subscriptions}
                        onAdd={handleAdd}
                        onEdit={handleEdit}
                        onDelete={handleDeleteRequest}
                        onPay={handlePayRequest}
                    />
                </div>
            </div>

            <AddSubscriptionModal
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                subscription={selectedSubscription}
                accounts={accounts}
                categories={categories}
                billingCycles={billingCycles}
            />

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Subscription?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Tindakan ini tidak dapat dibatalkan. Layanan ini tidak akan lagi membuat transaksi otomatis.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
                            Hapus
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog open={isPayDialogOpen} onOpenChange={setIsPayDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Bayar Langganan?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah Anda ingin memproses pembayaran manual untuk langganan <span className="font-semibold text-foreground">"{subscriptionToPay?.subscription_name}"</span> sekarang?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmPay} className="bg-primary hover:bg-primary/90">
                            Bayar Sekarang
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
