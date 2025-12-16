// resources/js/pages/Faults/Show.tsx
import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import FaultMap from '@/components/Map/FaultMap';
import { BreadcrumbItem, User } from '@/types';

// ShadCN UI Components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { AlertCircle, Clock, FileText, MapPin, Tag, Users, Edit, MessageSquare } from 'lucide-react';

interface FaultUpdate {
  id: number;
  fault_id: number;
  user_id: number;
  user: User;
  comment: string;
  status: string | null;
  created_at: string;
}

interface FaultAttachment {
  id: number;
  fault_id: number;
  file_path: string;
  file_name: string;
  file_type: string;
  created_at: string;
}

interface Fault {
  id: number;
  user_id: number;
  user: User;
  title: string;
  description: string;
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  status: string;
  severity: number;
  impact: number;
  created_at: string;
  updated_at: string;
  updates: FaultUpdate[];
  attachments: FaultAttachment[];
}

interface ShowProps {
  fault: Fault;
  canEdit: boolean;
  canUpdateStatus: boolean;
}

export default function Show({ fault, canEdit, canUpdateStatus }: ShowProps) {
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  
  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: 'Faults',
      href: '/faults',
    },
    {
      title: `Fault #${fault.id}`,
      href: `/faults/${fault.id}`,
    },
  ];

  // Form for status updates
  const { data, setData, post, processing, errors, reset } = useForm({
    status: fault.status,
    comment: '',
  });

  const handleStatusUpdate = () => {
    post(`/faults/${fault.id}/status`, {
      onSuccess: () => {
        reset();
        setIsUpdateDialogOpen(false);
      },
    });
  };

  // Format date as "Month Day, Year at HH:MM"
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }) + ' at ' + date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Status badge variant mapping
  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'pending': return "secondary";
      case 'in_progress': return "default";
      case 'resolved': return "outline";
      case 'closed': return "destructive";
      default: return "default";
    }
  };

  // Impact and severity color mapping
  const getSeverityColor = (level: number): string => {
    switch (level) {
      case 5: return "text-red-600 dark:text-red-400";
      case 4: return "text-orange-600 dark:text-orange-400";
      case 3: return "text-yellow-600 dark:text-yellow-400";
      case 2: return "text-blue-600 dark:text-blue-400";
      case 1: return "text-green-600 dark:text-green-400";
      default: return "text-gray-600 dark:text-gray-400";
    }
  };

  // Calculate priority score
  const priorityScore = fault.severity * fault.impact;

  // Determine if the fault has location data
  const hasLocationData = fault.latitude !== null && fault.longitude !== null;

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Fault #${fault.id}: ${fault.title}`} />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Card */}
          <Card className="mb-6">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div>
                <CardTitle className="text-2xl font-bold">{fault.title}</CardTitle>
                <CardDescription>
                  Reported by {fault.user.name} on {formatDate(fault.created_at)}
                </CardDescription>
              </div>
              <div className="flex gap-2">
                {canUpdateStatus && (
                  <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
                    <DialogTrigger asChild>
                      <Button>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Update Status
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Update Fault Status</DialogTitle>
                        <DialogDescription>
                          Update the status and add a comment to this fault.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="status" className="text-right">
                            Status
                          </Label>
                          <Select
                            value={data.status}
                            onValueChange={(value) => setData('status', value)}
                          >
                            <SelectTrigger className="col-span-3">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="in_progress">In Progress</SelectItem>
                              <SelectItem value="resolved">Resolved</SelectItem>
                              <SelectItem value="closed">Closed</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="comment" className="text-right">
                            Comment
                          </Label>
                          <Textarea
                            id="comment"
                            value={data.comment}
                            onChange={(e) => setData('comment', e.target.value)}
                            placeholder="Add a comment about this status update"
                            className="col-span-3"
                            rows={4}
                          />
                        </div>
                        {errors.status && <p className="text-red-500 text-sm col-span-4">{errors.status}</p>}
                        {errors.comment && <p className="text-red-500 text-sm col-span-4">{errors.comment}</p>}
                      </div>
                      <DialogFooter>
                        <Button type="submit" onClick={handleStatusUpdate} disabled={processing}>
                          Update Status
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
                
                {canEdit && (
                  <Button variant="outline" asChild>
                    <Link href={route('faults.edit', fault.id)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit Fault
                    </Link>
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <Badge 
                variant={getStatusVariant(fault.status)}
                className="mb-2 px-2.5 py-1"
              >
                {fault.status.replace('_', ' ')}
              </Badge>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Description Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-line">{fault.description}</p>
                </CardContent>
              </Card>

              {/* Location Card */}
              {hasLocationData && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center">
                      <MapPin className="mr-2 h-4 w-4" />
                      Location
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="h-[350px] rounded-md overflow-hidden border">
                      <FaultMap
                        faults={[{
                          id: fault.id,
                          title: fault.title,
                          status: fault.status,
                          severity: fault.severity,
                          latitude: fault.latitude!,
                          longitude: fault.longitude!,
                          address: fault.address || undefined
                        }]}
                        center={[fault.latitude!, fault.longitude!]}
                        zoom={15}
                        height="100%"
                      />
                    </div>
                    {fault.address && (
                      <div className="flex items-start gap-2">
                        <MapPin className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                        <p className="text-sm text-muted-foreground">{fault.address}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Attachments Card */}
              {fault.attachments.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center">
                      <FileText className="mr-2 h-4 w-4" />
                      Attachments
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {fault.attachments.map((attachment) => {
                        const isImage = attachment.file_type.startsWith('image/');
                        return (
                          <Card key={attachment.id} className="overflow-hidden">
                            {isImage ? (
                              <div className="h-40 flex items-center justify-center p-2 bg-muted/40">
                                <img
                                  src={`/storage/${attachment.file_path}`}
                                  alt={attachment.file_name}
                                  className="max-w-full max-h-full object-contain"
                                />
                              </div>
                            ) : (
                              <div className="h-40 flex items-center justify-center p-2 bg-muted/40">
                                <div className="text-center">
                                  <FileText className="h-12 w-12 mx-auto text-muted-foreground" />
                                  <p className="mt-1 text-sm text-muted-foreground truncate">
                                    {attachment.file_name}
                                  </p>
                                </div>
                              </div>
                            )}
                            <CardFooter className="py-2 px-4 bg-muted/20 border-t flex justify-between items-center">
                              <span className="text-xs text-muted-foreground truncate">
                                {attachment.file_name.length > 20
                                  ? attachment.file_name.substring(0, 20) + '...'
                                  : attachment.file_name}
                              </span>
                              <Button variant="outline" size="sm" asChild className="ml-auto">
                                <a
                                  href={`/storage/${attachment.file_path}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  Download
                                </a>
                              </Button>
                            </CardFooter>
                          </Card>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-6">
              {/* Fault Details Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Fault Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Status:</span>
                    </div>
                    <Badge variant={getStatusVariant(fault.status)}>
                      {fault.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Severity:</span>
                    </div>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className={`font-medium ${getSeverityColor(fault.severity)}`}>
                            {fault.severity}/5
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{fault.severity === 5 ? 'Critical' : 
                              fault.severity === 4 ? 'High' : 
                              fault.severity === 3 ? 'Medium' : 
                              fault.severity === 2 ? 'Low' : 
                              'Minimal'} severity
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Impact:</span>
                    </div>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className={`font-medium ${getSeverityColor(fault.impact)}`}>
                            {fault.impact}/5
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{fault.impact === 5 ? 'Critical' : 
                              fault.impact === 4 ? 'High' : 
                              fault.impact === 3 ? 'Medium' : 
                              fault.impact === 2 ? 'Low' : 
                              'Minimal'} impact
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Priority Score:</span>
                    </div>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Badge 
                            variant="outline" 
                            className={`font-medium ${
                              priorityScore > 20 ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300' :
                              priorityScore > 15 ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300' :
                              priorityScore > 10 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300' :
                              priorityScore > 5 ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300' :
                              'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
                            }`}
                          >
                            {priorityScore}
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Priority score: Severity × Impact</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </CardContent>
              </Card>

              {/* Timeline Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Clock className="mr-2 h-4 w-4" />
                    Timeline
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {fault.updates.map((update, index) => (
                      <div key={update.id} className="relative pl-6 pb-4">
                        {/* Vertical timeline line */}
                        {index < fault.updates.length - 1 && (
                          <div className="absolute top-2 left-[11px] bottom-0 w-0.5 bg-border"></div>
                        )}
                        
                        {/* Timeline dot */}
                        <div className={`absolute top-2 left-1.5 h-3 w-3 rounded-full ${
                          update.status === 'pending' ? 'bg-yellow-500' :
                          update.status === 'in_progress' ? 'bg-blue-500' :
                          update.status === 'resolved' ? 'bg-green-500' :
                          update.status === 'closed' ? 'bg-gray-500' :
                          'bg-primary'
                        }`}></div>
                        
                        <div className="mb-1">
                          {update.status && (
                            <Badge 
                              variant={getStatusVariant(update.status)}
                              className="mb-1"
                            >
                              {update.status.replace('_', ' ')}
                            </Badge>
                          )}
                        </div>
                        
                        <p className="text-sm mb-1">{update.comment}</p>
                        
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Users className="h-3 w-3" />
                          <span>{update.user.name}</span>
                          <span className="mx-1">•</span>
                          <Clock className="h-3 w-3" />
                          <span>{formatDate(update.created_at)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Reporter Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Reported By</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium">{fault.user.name}</div>
                      <div className="text-sm text-muted-foreground">{fault.user.email}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}