// resources/js/pages/Faults/Edit.tsx
import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import FaultMap from '@/components/Map/FaultMap';
import { BreadcrumbItem } from '@/types';

// ShadCN UI Components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { AlertCircle, MapPin, AlertTriangle, FileText, Trash2, Check, Upload } from 'lucide-react';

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
  title: string;
  description: string;
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  status: string;
  severity: number;
  impact: number;
  attachments: FaultAttachment[];
}

interface EditProps {
  fault: Fault;
}

export default function Edit({ fault }: EditProps) {
  const [locationSelected, setLocationSelected] = useState(true);
  
  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: 'Faults',
      href: '/faults',
    },
    {
      title: `Fault #${fault.id}`,
      href: `/faults/${fault.id}`,
    },
    {
      title: 'Edit',
      href: `/faults/${fault.id}/edit`,
    },
  ];

  const { data, setData, post, processing, errors } = useForm({
    title: fault.title,
    description: fault.description,
    latitude: fault.latitude,
    longitude: fault.longitude,
    address: fault.address,
    severity: fault.severity,
    impact: fault.impact,
    attachments: [] as File[],
  });

  const handleLocationSelect = (location: {lat: number; lng: number}) => {
    setData({
      ...data,
      latitude: location.lat,
      longitude: location.lng,
    });
    setLocationSelected(true);
    
    // Optionally: Reverse geocode to get address
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${location.lat}&lon=${location.lng}`)
      .then(response => response.json())
      .then(result => {
        if (result.display_name) {
          setData('address', result.display_name);
        }
      })
      .catch(error => console.error('Error getting address:', error));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Use post with method: 'put' to submit as PUT request
    post(route('faults.update', fault.id), {
      method: 'put',
      forceFormData: true,
    });
  };

  const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setData('attachments', Array.from(e.target.files));
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Edit Fault #${fault.id}`} />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-bold">Edit Fault #{fault.id}</CardTitle>
              <CardDescription>Update the details of this fault report</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={data.title}
                      onChange={(e) => setData('title', e.target.value)}
                      required
                    />
                    {errors.title && (
                      <p className="text-sm text-destructive flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4" />
                        {errors.title}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={data.description}
                      onChange={(e) => setData('description', e.target.value)}
                      rows={5}
                      required
                    />
                    {errors.description && (
                      <p className="text-sm text-destructive flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4" />
                        {errors.description}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="location">Location</Label>
                      <Badge variant="outline" className="ml-2">
                        Click on map to update location
                      </Badge>
                    </div>
                    <div className="h-[400px] border rounded-md overflow-hidden">
                      <FaultMap
                        center={[
                          data.latitude ? Number(data.latitude) : 0, 
                          data.longitude ? Number(data.longitude) : 0
                        ]}
                        zoom={data.latitude && data.longitude ? 15 : 2}
                        height="100%"
                        onLocationSelect={handleLocationSelect}
                        faults={data.latitude && data.longitude ? [
                          {
                            id: fault.id,
                            title: data.title,
                            status: fault.status,
                            severity: data.severity,
                            latitude: Number(data.latitude),
                            longitude: Number(data.longitude),
                          }
                        ] : []}
                      />
                    </div>
                    {locationSelected && data.latitude && data.longitude ? (
                      <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1">
                        <Check className="h-4 w-4" />
                        Location: {Number(data.latitude).toFixed(6)}, {Number(data.longitude).toFixed(6)}
                      </p>
                    ) : (
                      <p className="text-sm text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4" />
                        Please select a location on the map
                      </p>
                    )}
                    {(errors.latitude || errors.longitude) && (
                      <p className="text-sm text-destructive flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4" />
                        {errors.latitude || errors.longitude}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      value={data.address || ''}
                      onChange={(e) => setData('address', e.target.value)}
                      placeholder="Address or location description"
                    />
                    {errors.address && (
                      <p className="text-sm text-destructive flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4" />
                        {errors.address}
                      </p>
                    )}
                  </div>

                  <Separator className="my-6" />

                  <div className="space-y-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="severity">Severity</Label>
                        <Badge variant={data.severity >= 4 ? "destructive" : data.severity >= 3 ? "secondary" : "outline"}>
                          {data.severity}/5
                        </Badge>
                      </div>
                      <Slider
                        id="severity"
                        min={1}
                        max={5}
                        step={1}
                        value={[data.severity]}
                        onValueChange={(value) => setData('severity', value[0])}
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Minor (1)</span>
                        <span>Moderate (3)</span>
                        <span>Severe (5)</span>
                      </div>
                      {errors.severity && (
                        <p className="text-sm text-destructive flex items-center gap-1">
                          <AlertTriangle className="h-4 w-4" />
                          {errors.severity}
                        </p>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="impact">Impact</Label>
                        <Badge variant={data.impact >= 4 ? "destructive" : data.impact >= 3 ? "secondary" : "outline"}>
                          {data.impact}/5
                        </Badge>
                      </div>
                      <Slider
                        id="impact"
                        min={1}
                        max={5}
                        step={1}
                        value={[data.impact]}
                        onValueChange={(value) => setData('impact', value[0])}
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Low (1)</span>
                        <span>Medium (3)</span>
                        <span>High (5)</span>
                      </div>
                      {errors.impact && (
                        <p className="text-sm text-destructive flex items-center gap-1">
                          <AlertTriangle className="h-4 w-4" />
                          {errors.impact}
                        </p>
                      )}
                    </div>
                  </div>

                  <Separator className="my-6" />

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="attachments" className="mb-2 block">Add New Attachments</Label>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => document.getElementById('attachments')?.click()}
                          className="gap-2"
                        >
                          <Upload className="h-4 w-4" />
                          Choose Files
                        </Button>
                        <p className="text-sm text-muted-foreground">
                          {data.attachments.length > 0 
                            ? `${data.attachments.length} file(s) selected` 
                            : 'No files selected'}
                        </p>
                      </div>
                      <Input
                        id="attachments"
                        type="file"
                        onChange={handleAttachmentChange}
                        multiple
                        className="hidden"
                      />
                      <p className="text-xs text-muted-foreground mt-2">
                        You can upload multiple files (images, PDFs, documents). Max size: 10MB each.
                      </p>
                      {errors.attachments && (
                        <p className="text-sm text-destructive flex items-center gap-1 mt-2">
                          <AlertTriangle className="h-4 w-4" />
                          {errors.attachments}
                        </p>
                      )}
                    </div>
                    
                    {fault.attachments.length > 0 && (
                      <div className="mt-6">
                        <h4 className="text-sm font-medium mb-3">Current Attachments</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {fault.attachments.map((attachment) => {
                            const isImage = attachment.file_type.startsWith('image/');
                            return (
                              <Card key={attachment.id} className="overflow-hidden">
                                {isImage ? (
                                  <div className="h-32 flex items-center justify-center p-2 bg-muted/40">
                                    <img
                                      src={`/storage/${attachment.file_path}`}
                                      alt={attachment.file_name}
                                      className="max-w-full max-h-full object-contain"
                                    />
                                  </div>
                                ) : (
                                  <div className="h-32 flex items-center justify-center p-2 bg-muted/40">
                                    <div className="text-center">
                                      <FileText className="h-10 w-10 mx-auto text-muted-foreground" />
                                      <p className="mt-1 text-xs text-muted-foreground truncate max-w-full px-2">
                                        {attachment.file_name}
                                      </p>
                                    </div>
                                  </div>
                                )}
                                <CardFooter className="py-2 px-3 bg-muted/20 border-t flex justify-between items-center">
                                  <a
                                    href={`/storage/${attachment.file_path}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-primary hover:underline truncate flex-grow"
                                  >
                                    View
                                  </a>
                                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive">
                                    <Trash2 className="h-4 w-4" />
                                    <span className="sr-only">Delete</span>
                                  </Button>
                                </CardFooter>
                              </Card>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-4 pt-4">
                  <Button variant="outline" type="button" asChild>
                    <a href={route('faults.show', fault.id)}>Cancel</a>
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={processing || !locationSelected}
                    className="min-w-32"
                  >
                    {processing ? 'Updating...' : 'Update Fault'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}