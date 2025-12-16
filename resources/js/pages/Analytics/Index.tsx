import React, { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip as ChartTooltip, 
  Legend, 
  ArcElement, 
  PointElement, 
  LineElement 
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { BreadcrumbItem } from '@/types';
import { 
  BarChart3, 
  PieChart, 
  LineChart,
  Map,
  Calendar
} from 'lucide-react';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  ChartTooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

interface FaultStat {
  status?: string;
  severity?: number;
  count: number;
  date?: string;
}

interface AnalyticsProps {
  auth: {
    user: {
      name: string;
    }
  };
  dateRange: {
    start: string;
    end: string;
  };
  faultsByStatus: FaultStat[];
  faultsBySeverity: FaultStat[];
  faultsByDate: FaultStat[];
  avgResolutionTime: number;
}

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Analytics',
    href: '/analytics',
  },
];

export default function Index({ dateRange, faultsByStatus, faultsBySeverity, faultsByDate, avgResolutionTime }: AnalyticsProps) {
  const [startDate, setStartDate] = useState(dateRange.start);
  const [endDate, setEndDate] = useState(dateRange.end);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Check for dark mode on mount and when theme changes
  useEffect(() => {
    const darkModeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const isDark = document.documentElement.classList.contains('dark') || 
                  (darkModeMediaQuery.matches && localStorage.getItem('appearance') === 'system');
    
    setIsDarkMode(isDark);
    
    const updateTheme = () => {
      const isDark = document.documentElement.classList.contains('dark');
      setIsDarkMode(isDark);
    };
    
    // Listen for theme changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          updateTheme();
        }
      });
    });
    
    observer.observe(document.documentElement, { attributes: true });
    
    return () => observer.disconnect();
  }, []);

  // Theme-aware colors for charts
  const getChartColors = () => {
    return {
      textColor: isDarkMode ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.8)',
      gridColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
      statusColors: {
        pending: {
          bg: isDarkMode ? 'rgba(234, 179, 8, 0.6)' : 'rgba(255, 205, 86, 0.6)',
          border: isDarkMode ? 'rgb(234, 179, 8)' : 'rgb(255, 205, 86)',
        },
        in_progress: {
          bg: isDarkMode ? 'rgba(59, 130, 246, 0.6)' : 'rgba(54, 162, 235, 0.6)',
          border: isDarkMode ? 'rgb(59, 130, 246)' : 'rgb(54, 162, 235)',
        },
        resolved: {
          bg: isDarkMode ? 'rgba(34, 197, 94, 0.6)' : 'rgba(75, 192, 192, 0.6)',
          border: isDarkMode ? 'rgb(34, 197, 94)' : 'rgb(75, 192, 192)',
        },
        closed: {
          bg: isDarkMode ? 'rgba(156, 163, 175, 0.6)' : 'rgba(201, 203, 207, 0.6)',
          border: isDarkMode ? 'rgb(156, 163, 175)' : 'rgb(201, 203, 207)',
        },
      },
      severityColors: {
        bg: [
          isDarkMode ? 'rgba(239, 68, 68, 0.6)' : 'rgba(255, 99, 132, 0.6)',
          isDarkMode ? 'rgba(249, 115, 22, 0.6)' : 'rgba(255, 159, 64, 0.6)',
          isDarkMode ? 'rgba(234, 179, 8, 0.6)' : 'rgba(255, 205, 86, 0.6)',
          isDarkMode ? 'rgba(16, 185, 129, 0.6)' : 'rgba(75, 192, 192, 0.6)',
          isDarkMode ? 'rgba(59, 130, 246, 0.6)' : 'rgba(54, 162, 235, 0.6)',
        ],
        border: [
          isDarkMode ? 'rgb(239, 68, 68)' : 'rgb(255, 99, 132)',
          isDarkMode ? 'rgb(249, 115, 22)' : 'rgb(255, 159, 64)',
          isDarkMode ? 'rgb(234, 179, 8)' : 'rgb(255, 205, 86)',
          isDarkMode ? 'rgb(16, 185, 129)' : 'rgb(75, 192, 192)',
          isDarkMode ? 'rgb(59, 130, 246)' : 'rgb(54, 162, 235)',
        ],
      },
      lineColor: {
        border: isDarkMode ? 'rgb(34, 211, 238)' : 'rgb(75, 192, 192)',
        background: isDarkMode ? 'rgba(34, 211, 238, 0.5)' : 'rgba(75, 192, 192, 0.5)',
      }
    };
  };

  const chartColors = getChartColors();

  // Prepare data for status chart
  const statusData = {
    labels: faultsByStatus.map(item => (item.status || '').replace('_', ' ')),
    datasets: [
      {
        label: 'Fault Count by Status',
        data: faultsByStatus.map(item => item.count),
        backgroundColor: [
          chartColors.statusColors.pending.bg,
          chartColors.statusColors.in_progress.bg,
          chartColors.statusColors.resolved.bg,
          chartColors.statusColors.closed.bg,
        ],
        borderColor: [
          chartColors.statusColors.pending.border,
          chartColors.statusColors.in_progress.border,
          chartColors.statusColors.resolved.border,
          chartColors.statusColors.closed.border,
        ],
        borderWidth: 1,
      },
    ],
  };

  // Prepare data for severity chart
  const severityData = {
    labels: faultsBySeverity.map(item => `Severity ${item.severity}`),
    datasets: [
      {
        label: 'Fault Count by Severity',
        data: faultsBySeverity.map(item => item.count),
        backgroundColor: chartColors.severityColors.bg,
        borderColor: chartColors.severityColors.border,
        borderWidth: 1,
      },
    ],
  };

  // Prepare data for date chart
  const dateData = {
    labels: faultsByDate.map(item => new Date(item.date || '').toLocaleDateString()),
    datasets: [
      {
        label: 'Faults Reported',
        data: faultsByDate.map(item => item.count),
        borderColor: chartColors.lineColor.border,
        backgroundColor: chartColors.lineColor.background,
        tension: 0.1,
      },
    ],
  };

  // Chart options with theme awareness
  const chartOptions = {
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
          color: chartColors.textColor,
        },
        grid: {
          color: chartColors.gridColor,
        },
      },
      x: {
        ticks: {
          color: chartColors.textColor,
        },
        grid: {
          color: chartColors.gridColor,
        },
      },
    },
    plugins: {
      legend: {
        labels: {
          color: chartColors.textColor,
        },
      },
    },
  };

  const updateDateRange = () => {
    window.location.href = `/analytics?start_date=${startDate}&end_date=${endDate}`;
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Analytics" />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card>
            <CardHeader className="flex flex-col md:flex-row justify-between items-start md:items-center">
              <div>
                <CardTitle className="text-xl font-bold">Fault Analytics</CardTitle>
                <CardDescription>View and analyze fault reporting trends</CardDescription>
              </div>
              <Button asChild variant="outline" className="mt-4 md:mt-0">
                <Link href={route('analytics.map')}>
                  <Map className="mr-2 h-4 w-4" />
                  View Map
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-md">Date Range</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="start_date">Start Date</Label>
                      <Input
                        id="start_date"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="end_date">End Date</Label>
                      <Input
                        id="end_date"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                      />
                    </div>
                    <div className="flex items-end">
                      <Button onClick={updateDateRange} className="w-full md:w-auto">
                        <Calendar className="mr-2 h-4 w-4" />
                        Update
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-sm font-medium text-muted-foreground">Total Faults</div>
                    <div className="text-2xl font-bold mt-2">
                      {faultsByStatus.reduce((sum, item) => sum + parseInt(item.count.toString()), 0)}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-sm font-medium text-muted-foreground">Pending Faults</div>
                    <div className="text-2xl font-bold mt-2 text-yellow-600 dark:text-yellow-400">
                      {faultsByStatus.find(item => item.status === 'pending')?.count || 0}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-sm font-medium text-muted-foreground">Resolved Faults</div>
                    <div className="text-2xl font-bold mt-2 text-green-600 dark:text-green-400">
                      {faultsByStatus.find(item => item.status === 'resolved')?.count || 0}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-sm font-medium text-muted-foreground">Avg. Resolution Time</div>
                    <div className="text-2xl font-bold mt-2">
                      {avgResolutionTime > 0 ? `${avgResolutionTime} hrs` : 'N/A'}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-md font-medium">Faults by Status</CardTitle>
                    <PieChart className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="h-64">
                      <Pie 
                        data={statusData} 
                        options={{ 
                          maintainAspectRatio: false,
                          plugins: chartOptions.plugins 
                        }} 
                      />
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-md font-medium">Faults by Severity</CardTitle>
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="h-64">
                      <Bar 
                        data={severityData} 
                        options={{ 
                          maintainAspectRatio: false,
                          ...chartOptions
                        }} 
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-md font-medium">Faults Reported Over Time</CardTitle>
                  <LineChart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="h-72">
                    <Line 
                      data={dateData} 
                      options={{ 
                        maintainAspectRatio: false,
                        ...chartOptions
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}