// resources/js/pages/dashboard.tsx
import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import FaultMap from '@/components/Map/FaultMap';
import { BreadcrumbItem, SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { ChartLine, MapPin, AlertCircle, FileCheck, ListTodo, PlusCircle } from 'lucide-react';

interface Fault {
  id: number;
  title: string;
  status: string;
  severity: number;
  impact: number;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

interface DashboardProps {
  recentFaults: Fault[];
  faultStats: {
    total: number;
    pending: number;
    in_progress: number;
    resolved: number;
    closed: number;
  };
  urgentFaults: Fault[];
  canViewAnalytics: boolean;
  canUpdateStatus: boolean;
  isAdminOrTechnician: boolean;
}

export default function Dashboard({ 
  recentFaults, 
  faultStats, 
  urgentFaults, 
  canViewAnalytics,
  isAdminOrTechnician
}: DashboardProps) {
  const { auth } = usePage<SharedData>().props;
  
  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: 'Dashboard',
      href: '/dashboard',
    },
  ];

  const getStatusColor = (status: string): string => {
    const colors = {
      pending: 'text-yellow-600 dark:text-yellow-400',
      in_progress: 'text-blue-600 dark:text-blue-400',
      resolved: 'text-green-600 dark:text-green-400',
      closed: 'text-gray-600 dark:text-gray-400',
    };
    return colors[status as keyof typeof colors] || 'text-gray-600 dark:text-gray-400';
  };

  // Filter faults with valid coordinates for the map
  const mappableFaults = recentFaults.filter(
    fault => fault.latitude !== null && fault.longitude !== null
  );

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Dashboard" />

      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight">Welcome, {auth.user.name}</h1>
          <p className="text-muted-foreground">
            {isAdminOrTechnician 
              ? "Manage and track all reported faults across the system." 
              : "Track and manage your reported faults."}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Faults</CardTitle>
              <ListTodo className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{faultStats.total}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {isAdminOrTechnician ? "System-wide fault reports" : "Your submitted reports"}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{faultStats.pending}</div>
              <p className="text-xs text-muted-foreground mt-1">Awaiting action</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">In Progress</CardTitle>
              <ListTodo className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{faultStats.in_progress}</div>
              <p className="text-xs text-muted-foreground mt-1">Currently being addressed</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Resolved</CardTitle>
              <FileCheck className="h-4 w-4 text-green-600 dark:text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">{faultStats.resolved}</div>
              <p className="text-xs text-muted-foreground mt-1">Successfully completed</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
          {/* Map Card */}
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>
                {isAdminOrTechnician ? "Fault Locations" : "Your Reported Locations"}
              </CardTitle>
              <CardDescription>
                {isAdminOrTechnician 
                  ? "Geographical view of all reported faults" 
                  : "Geographical view of your reported faults"}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-80 rounded-md overflow-hidden">
                {mappableFaults.length > 0 ? (
                  <FaultMap faults={mappableFaults} height="100%" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center bg-muted/50">
                    <p className="text-muted-foreground">No faults with location data available</p>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter>
              {isAdminOrTechnician && (
                <Button asChild variant="outline" className="w-full">
                  <Link href="/analytics/map">
                    <MapPin className="mr-2 h-4 w-4" />
                    View Full Map
                  </Link>
                </Button>
              )}
            </CardFooter>
          </Card>

          {/* Priority Faults Card */}
          <Card>
            <CardHeader>
              <CardTitle>
                {isAdminOrTechnician ? "High Priority Faults" : "Your Priority Faults"}
              </CardTitle>
              <CardDescription>
                {isAdminOrTechnician
                  ? "Faults requiring immediate attention"
                  : "Your reports requiring attention"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {urgentFaults.length > 0 ? (
                  urgentFaults.map((fault) => (
                    <div key={fault.id} className="flex items-start">
                      <div className="mr-4 flex h-2 w-2 mt-1">
                        <span className={`relative flex h-3 w-3 ${fault.status === 'pending' ? 'animate-ping' : ''}`}>
                          <span 
                            className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                              fault.status === 'pending' ? 'bg-red-400' : 
                              fault.status === 'in_progress' ? 'bg-blue-400' : 
                              'bg-green-400'
                            }`}
                          ></span>
                          <span 
                            className={`relative inline-flex rounded-full h-3 w-3 ${
                              fault.status === 'pending' ? 'bg-red-500' : 
                              fault.status === 'in_progress' ? 'bg-blue-500' : 
                              'bg-green-500'
                            }`}
                          ></span>
                        </span>
                      </div>
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">
                          <Link 
                            href={route('faults.show', fault.id)} 
                            className="hover:underline"
                          >
                            {fault.title}
                          </Link>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Severity: {fault.severity}/5 • Impact: {fault.impact}/5
                        </p>
                        <p className="text-xs">
                          <span className={`font-medium ${getStatusColor(fault.status)}`}>
                            {fault.status.replace('_', ' ')}
                          </span>
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No high priority faults at the moment</p>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button asChild variant="outline" className="w-full">
                <Link href={isAdminOrTechnician ? "/faults?severity=5" : "/faults"}>
                  <ListTodo className="mr-2 h-4 w-4" />
                  View All {isAdminOrTechnician ? "High Priority" : "Your Faults"}
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button asChild size="lg" className="flex-1">
            <Link href={route('faults.create')}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Report New Fault
            </Link>
          </Button>
          <Button asChild size="lg" className="flex-1" variant="outline">
            <Link href={route('faults.index')}>
              <ListTodo className="mr-2 h-4 w-4" />
              View All Faults
            </Link>
          </Button>
          {canViewAnalytics && (
            <Button asChild size="lg" className="flex-1" variant="outline">
              <Link href={route('analytics.index')}>
                <ChartLine className="mr-2 h-4 w-4" />
                Analytics Dashboard
              </Link>
            </Button>
          )}
        </div>
      </div>
    </AppLayout>
  );
}