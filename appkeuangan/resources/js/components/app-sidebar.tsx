import { Link } from '@inertiajs/react';
import {
  BookOpen,
  Folder,
  LayoutGrid,
  Users,
  ArrowLeftRight,
  Wallet,
  BarChart3,
  PiggyBank,
  CreditCard,
  Repeat,
  Settings,
} from 'lucide-react';

import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,

} from '@/components/ui/sidebar';
import { dashboard, tabungan, transaksi, users } from '@/routes';
import budgets from '@/routes/budgets';
import roles from '@/routes/roles';
import permissions from '@/routes/permissions';
import masterData from '@/routes/master-data';
import { type NavItem } from '@/types';

import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: dashboard().url,
    icon: LayoutGrid,
    permission: 'menu.dashboard',
  },
  {
    title: 'User',
    href: users().url,
    icon: Users,
    permission: 'menu.user',
  },
  {
    title: 'Transaksi',
    href: transaksi().url,
    icon: ArrowLeftRight,
    permission: 'menu.transaksi',
  },
  {
    title: 'Anggaran',
    href: budgets.index().url,
    icon: Wallet,
    permission: 'menu.anggaran',
  },
  {
    title: 'Laporan',
    href: '/analytic',
    icon: BarChart3,
    permission: 'menu.analitik',
  },
  {
    title: 'Tabungan',
    href: tabungan().url,
    icon: PiggyBank,
    permission: 'menu.tabungan',
  },
  {
    title: 'Hutang',
    href: '/hutang',
    icon: CreditCard,
    permission: 'menu.hutang',
  },
  {
    title: 'Langganan',
    href: '/langganan',
    icon: Repeat,
    permission: 'menu.langganan',
  },

  {
    title: 'Configuration',
    icon: Settings,
    permission: 'menu.configuration',
    children: [
      {
        title: 'Roles',
        href: roles.index().url,
        permission: 'role.view',
      },
      {
        title: 'Permissions',
        href: permissions.index().url,
        permission: 'permission.view',
      },
      {
        title: 'Master Data',
        href: masterData.index().url,
        permission: 'master-data.view',
      },
    ],
  },
];


const footerNavItems: NavItem[] = [
  {
    title: 'Repository',
    href: 'https://github.com/laravel/react-starter-kit',
    icon: Folder,
  },
  {
    title: 'Documentation',
    href: 'https://laravel.com/docs/starter-kits#react',
    icon: BookOpen,
  },
];

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href={dashboard().url} prefetch>
                <AppLogo />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={mainNavItems} />
      </SidebarContent>

      <SidebarFooter>
        <NavFooter items={footerNavItems} className="mt-auto" />
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
