import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import FaultMap from '@/components/Map/FaultMap';
import { BreadcrumbItem } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { AlertCircle, ArrowLeftRight, MapPin, Info } from 'lucide-react';

interface FaultData {
  id: number;
  title: string;
  status: string;
  severity: number;
  latitude: number;
  longitude: number;
  address?: string;
}

interface MapViewProps {
  auth: {
    user: {
      name: string;
    }
  };
  faults: FaultData[];
}

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Analytics',
    href: '/analytics',
  },
  {
    title: 'Fault Map',
    href: '/analytics/map',
  },
];

export default function MapView({ faults }: MapViewProps) {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [filteredFaults, setFilteredFaults] = useState<FaultData[]>(faults);

  // Status badge colors
  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'pending': return 'bg-yellow-200 text-yellow-800 dark:bg-yellow-700 dark:text-yellow-100';
      case 'in_progress': return 'bg-blue-200 text-blue-800 dark:bg-blue-700 dark:text-blue-100';
      case 'resolved': return 'bg-green-200 text-green-800 dark:bg-green-700 dark:text-green-100';
      case 'closed': return 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-100';
      default: return 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-100';
    }
  };

  // Apply filters
  const applyFilters = () => {
    let filtered = [...faults];

    if (statusFilter !== 'all') {
      filtered = filtered.filter(fault => fault.status === statusFilter);
    }

    if (severityFilter !== 'all') {
      const severityLevel = parseInt(severityFilter);
      filtered = filtered.filter(fault => fault.severity === severityLevel);
    }

    setFilteredFaults(filtered);
  };

  // Reset filters
  const resetFilters = () => {
    setStatusFilter('all');
    setSeverityFilter('all');
    setFilteredFaults(faults);
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Fault Map" />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-bold">Fault Map View</CardTitle>
              <CardDescription>
                Geographic visualization of all reported faults
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Filters */}
              <Card className="bg-muted/40">
                <CardHeader className="pb-2">
                  <CardTitle className="text-md">Filter Faults</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="status-filter">Status</Label>
                      <Select
                        value={statusFilter}
                        onValueChange={setStatusFilter}
                      >
                        <SelectTrigger id="status-filter">
                          <SelectValue placeholder="Select status" />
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
                      <Label htmlFor="severity-filter">Severity</Label>
                      <Select
                        value={severityFilter}
                        onValueChange={setSeverityFilter}
                      >
                        <SelectTrigger id="severity-filter">
                          <SelectValue placeholder="Select severity" />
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
                      <Button onClick={applyFilters} className="flex-1">
                        <ArrowLeftRight className="mr-2 h-4 w-4" />
                        Apply Filters
                      </Button>
                      <Button variant="outline" onClick={resetFilters} className="flex-1">
                        Reset
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Legend */}
              <div className="flex flex-wrap gap-3">
                <Badge variant="outline" className="bg-orange-200 text-orange-800 dark:bg-orange-700 dark:text-orange-100">
                  <div className="w-2 h-2 rounded-full bg-orange-500 dark:bg-orange-300 mr-1.5"></div>
                  Pending
                </Badge>
                <Badge variant="outline" className="bg-blue-200 text-blue-800 dark:bg-blue-700 dark:text-blue-100">
                  <div className="w-2 h-2 rounded-full bg-blue-500 dark:bg-blue-300 mr-1.5"></div>
                  In Progress
                </Badge>
                <Badge variant="outline" className="bg-green-200 text-green-800 dark:bg-green-700 dark:text-green-100">
                  <div className="w-2 h-2 rounded-full bg-green-500 dark:bg-green-300 mr-1.5"></div>
                  Resolved
                </Badge>
                <Badge variant="outline" className="bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-100">
                  <div className="w-2 h-2 rounded-full bg-gray-500 dark:bg-gray-300 mr-1.5"></div>
                  Closed
                </Badge>
              </div>

              {/* Map */}
              <div className="border rounded-lg overflow-hidden h-[600px] bg-muted/20">
                {filteredFaults.length > 0 ? (
                  <FaultMap faults={filteredFaults} height="100%" />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center p-6">
                      <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-medium">No faults match the current filters</h3>
                      <p className="text-muted-foreground mt-2">Try adjusting your filter criteria</p>
                      <Button variant="outline" onClick={resetFilters} className="mt-4">
                        Reset Filters
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Stats */}
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Showing {filteredFaults.length} of {faults.length} total faults
                  </span>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Info className="h-4 w-4" />
                  <span>Click on markers to view fault details</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}