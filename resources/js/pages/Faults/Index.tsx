// resources/js/pages/Faults/Index.tsx
import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem, User, SharedData } from '@/types';
import { usePage } from '@inertiajs/react';

// ShadCN UI Components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { AlertCircle, FileText, Filter, Plus, ListFilter, ArrowUpDown } from 'lucide-react';

interface Fault {
  id: number;
  title: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  severity: number;
  user: User;
  created_at: string;
}

interface FaultsPageProps {
  auth: SharedData['auth'];
  faults: {
    data: Fault[];
    links: Array<{ url: string | null; label: string; active: boolean }> // Pagination links
  };
  filters: {
    status?: string;
    severity?: string;
  };
}

export default function Index({ faults, filters }: FaultsPageProps) {
  const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
  const [severityFilter, setSeverityFilter] = useState(filters.severity || 'all');

  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: 'Faults',
      href: '/faults',
    },
  ];

  const applyFilters = () => {
    const queryParams = new URLSearchParams();
    if (statusFilter && statusFilter !== 'all') queryParams.append('status', statusFilter);
    if (severityFilter && severityFilter !== 'all') queryParams.append('severity', severityFilter);
    window.location.href = `/faults?${queryParams.toString()}`;
  };

  const clearFilters = () => {
    setStatusFilter('all');
    setSeverityFilter('all');
    window.location.href = '/faults';
  };

  // Status badge styling
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">Pending</Badge>;
      case 'in_progress':
        return <Badge variant="default">In Progress</Badge>;
      case 'resolved':
        return <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300 border-green-200 dark:border-green-900/30">Resolved</Badge>;
      case 'closed':
        return <Badge variant="outline" className="bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300 border-gray-200 dark:border-gray-900/30">Closed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Severity badge styling
  const getSeverityBadge = (severity: number) => {
    switch (severity) {
      case 5:
        return <Badge variant="destructive">{severity}/5</Badge>;
      case 4:
        return <Badge variant="outline" className="bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300 border-orange-200 dark:border-orange-900/30">{severity}/5</Badge>;
      case 3:
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300 border-yellow-200 dark:border-yellow-900/30">{severity}/5</Badge>;
      case 2:
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300 border-blue-200 dark:border-blue-900/30">{severity}/5</Badge>;
      case 1:
        return <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300 border-green-200 dark:border-green-900/30">{severity}/5</Badge>;
      default:
        return <Badge variant="outline">{severity}/5</Badge>;
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Fault Reports" />

      <div className="p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Fault Reports</h2>
            <p className="text-muted-foreground">Manage and track all reported faults</p>
          </div>
          <Button asChild>
            <Link href={route('faults.create')} className="whitespace-nowrap">
              <Plus className="mr-2 h-4 w-4" />
              Report New Fault
            </Link>
          </Button>
        </div>

        {/* Filters Card */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center">
              <Filter className="mr-2 h-4 w-4" />
              Filters
            </CardTitle>
            <CardDescription>Filter fault reports by status and severity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger id="status" className="w-full">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="severity">Severity</Label>
                <Select value={severityFilter} onValueChange={setSeverityFilter}>
                  <SelectTrigger id="severity" className="w-full">
                    <SelectValue placeholder="All Severities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Severities</SelectItem>
                    <SelectItem value="1">1 - Minor</SelectItem>
                    <SelectItem value="2">2</SelectItem>
                    <SelectItem value="3">3 - Moderate</SelectItem>
                    <SelectItem value="4">4</SelectItem>
                    <SelectItem value="5">5 - Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end gap-2">
                <Button onClick={applyFilters} className="gap-2">
                  <ListFilter className="h-4 w-4" />
                  Apply Filters
                </Button>
                <Button variant="outline" onClick={clearFilters}>
                  Clear
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Faults Table */}
        <Card>
          <CardContent className="p-0">
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead className="[&_tr]:border-b">
                  <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">
                      <div className="flex items-center gap-1">
                        ID
                        <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">
                      <div className="flex items-center gap-1">
                        Title
                        <ArrowUpDown className="h-3 w-3" />
                      </div>
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">
                      Status
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">
                      Severity
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">
                      Reported By
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">
                      Date
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {faults.data.length > 0 ? (
                    faults.data.map((fault) => (
                      <tr key={fault.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                        <td className="p-4 align-middle">{fault.id}</td>
                        <td className="p-4 align-middle font-medium">
                          {fault.title}
                        </td>
                        <td className="p-4 align-middle">
                          {getStatusBadge(fault.status)}
                        </td>
                        <td className="p-4 align-middle">
                          {getSeverityBadge(fault.severity)}
                        </td>
                        <td className="p-4 align-middle">
                          {fault.user.name}
                        </td>
                        <td className="p-4 align-middle">
                          {new Date(fault.created_at).toLocaleDateString()}
                        </td>
                        <td className="p-4 align-middle">
                          <Button variant="ghost" size="sm" asChild className="h-8 px-2">
                            <Link href={route('faults.show', fault.id)}>
                              <FileText className="h-4 w-4 mr-1" />
                              View
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="h-24 text-center">
                        <div className="flex flex-col items-center justify-center gap-1 p-4">
                          <AlertCircle className="h-6 w-6 text-muted-foreground" />
                          <p className="text-sm text-muted-foreground">No fault reports found</p>
                          {(statusFilter !== 'all' || severityFilter !== 'all') && (
                            <Button variant="outline" size="sm" onClick={clearFilters} className="mt-2">
                              Clear filters
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
          <CardFooter className="py-4 px-6 border-t">
            {/* ShadCN Pagination */}
            {faults.links && faults.links.length > 3 && (
              <div className="w-full">
                <Pagination>
                  <PaginationContent>
                    {faults.links.map((link, i) => {
                      // Skip the first and last elements if they are "Previous" and "Next"
                      if (i === 0) {
                        return (
                          <PaginationItem key="previous">
                            <PaginationPrevious 
                              href={link.url || '#'} 
                              aria-disabled={!link.url}
                              className={!link.url ? "pointer-events-none opacity-50" : ""}
                            />
                          </PaginationItem>
                        );
                      }
                      
                      if (i === faults.links.length - 1) {
                        return (
                          <PaginationItem key="next">
                            <PaginationNext 
                              href={link.url || '#'} 
                              aria-disabled={!link.url}
                              className={!link.url ? "pointer-events-none opacity-50" : ""}
                            />
                          </PaginationItem>
                        );
                      }
                      
                      // Handle ellipsis
                      if (link.label.includes('...')) {
                        return (
                          <PaginationItem key={`ellipsis-${i}`}>
                            <PaginationEllipsis />
                          </PaginationItem>
                        );
                      }
                      
                      // Regular page numbers
                      return (
                        <PaginationItem key={link.label}>
                          <PaginationLink 
                            href={link.url || '#'} 
                            isActive={link.active}
                          >
                            {link.label}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    })}
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </CardFooter>
        </Card>
      </div>
    </AppLayout>
  );
}