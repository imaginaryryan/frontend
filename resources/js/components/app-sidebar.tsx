// resources/js/components/app-sidebar.tsx
import React from 'react';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { LayoutDashboard, FileBarChart, Flag, MapPin } from 'lucide-react';
import AppLogo from './app-logo';
import { SharedData } from '@/types';

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const isAdminOrTechnician = auth.user.roles && 
        auth.user.roles.some((role: {name: string}) => ['admin', 'technician'].includes(role.name));

    // Define navigation items based on user role
    const mainNavItems: NavItem[] = [
        {
            title: 'Dashboard',
            href: '/dashboard',
            icon: LayoutDashboard,
        },
        {
            title: 'Faults',
            href: '/faults',
            icon: Flag,
        },
    ];

    // Add admin/technician specific nav items
    if (isAdminOrTechnician) {
        mainNavItems.push(
            {
                title: 'Analytics',
                href: '/analytics',
                icon: FileBarChart,
            },
            {
                title: 'Map View',
                href: '/analytics/map',
                icon: MapPin,
            }
        );
    }

    const footerNavItems: NavItem[] = [
     
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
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