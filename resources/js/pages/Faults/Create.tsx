// resources/js/pages/Faults/Create.tsx
import React, { useState, JSX } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import FaultMap from '@/components/Map/FaultMap';
import { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { MapPin, AlertTriangle, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface FaultFormData {
  title: string;
  description: string;
  latitude: string | number;
  longitude: string | number;
  address: string;
  severity: number;
  impact: number;
  attachments: File[] | null;
  [key: string]: string | number | File[] | null;
}

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Faults',
    href: '/faults',
  },
  {
    title: 'Report a Fault',
    href: '/faults/create',
  },
];

export default function Create(): JSX.Element {
  const [locationSelected, setLocationSelected] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const { toast } = useToast();
  
  const { data, setData, post, processing, errors, reset } = useForm<FaultFormData>({
    title: '',
    description: '',
    latitude: '',
    longitude: '',
    address: '',
    severity: 3,
    impact: 3,
    attachments: null,
  });

  const handleLocationSelect = (location: {lat: number; lng: number}) => {
    setData({
      ...data,
      latitude: location.lat,
      longitude: location.lng,
    });
    setLocationSelected(true);
    
    // Reverse geocode to get address
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${location.lat}&lon=${location.lng}`)
      .then(response => response.json())
      .then(result => {
        if (result.display_name) {
          setData('address', result.display_name);
        }
      })
      .catch(error => console.error('Error getting address:', error));
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Error",
        description: "Geolocation is not supported by your browser",
        variant: "destructive"
      });
      return;
    }

    setIsLoadingLocation(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        
        handleLocationSelect({
          lat: latitude,
          lng: longitude
        });
        
        setIsLoadingLocation(false);
        toast({
          title: "Location detected",
          description: "Your current location has been set",
          variant: "default"
        });
      },
      (error) => {
        console.error('Error getting location:', error);
        toast({
          title: "Location error",
          description: "Unable to retrieve your location. Please select manually on the map.",
          variant: "destructive"
        });
        setIsLoadingLocation(false);
      },
      { enableHighAccuracy: true }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!locationSelected) {
      toast({
        title: "Location required",
        description: "Please select a location on the map",
        variant: "destructive"
      });
      return;
    }
    
    post(route('faults.store'), {
      onSuccess: () => {
        reset();
        setLocationSelected(false);
        toast({
          title: "Success!",
          description: "Your fault report has been submitted successfully",
          variant: "default"
        });
      },
      onError: () => {
        toast({
          title: "Error",
          description: "There was a problem submitting your report. Please check the form and try again.",
          variant: "destructive"
        });
      }
    });
  };

  const handleAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setData('attachments', Array.from(e.target.files));
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Report a Fault" />

      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card>
            <CardHeader>
              <CardTitle>Report a Fault</CardTitle>
              <CardDescription>Provide details about the issue you're reporting</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={data.title}
                      onChange={(e) => setData('title', e.target.value)}
                      placeholder="Provide a short, descriptive title"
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
                      placeholder="Detailed description of the issue"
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
                    <Label>Location</Label>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm text-muted-foreground">
                        Click on the map to select the fault location or use the button below
                      </p>
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={handleGetCurrentLocation} 
                        disabled={isLoadingLocation}
                        className="gap-2"
                      >
                        <MapPin className="h-4 w-4" />
                        {isLoadingLocation ? 'Getting location...' : 'Use my location'}
                      </Button>
                    </div>
                    <div className="h-96 border rounded-md overflow-hidden">
                      <FaultMap
                        center={[-19.015438, 29.154857]} // Default to Zimbabwe center
                        zoom={7}
                        height="100%"
                        onLocationSelect={handleLocationSelect}
                      />
                    </div>
                    {locationSelected ? (
                      <p className="text-sm text-green-600 dark:text-green-400 mt-2 flex items-center gap-1">
                        <Check className="h-4 w-4" />
                        Location selected: {Number(data.latitude).toFixed(6)}, {Number(data.longitude).toFixed(6)}
                      </p>
                    ) : (
                      <p className="text-sm text-amber-600 dark:text-amber-400 mt-2 flex items-center gap-1">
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
                      value={data.address}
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

                  <div className="space-y-2">
                    <Label htmlFor="severity">
                      Severity: <span className="font-bold">{data.severity}</span>
                    </Label>
                    <Slider
                      id="severity"
                      min={1}
                      max={5}
                      step={1}
                      value={[data.severity]}
                      onValueChange={(value) => setData('severity', value[0])}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Minor</span>
                      <span>Severe</span>
                    </div>
                    {errors.severity && (
                      <p className="text-sm text-destructive flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4" />
                        {errors.severity}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="impact">
                      Impact: <span className="font-bold">{data.impact}</span>
                    </Label>
                    <Slider
                      id="impact"
                      min={1}
                      max={5}
                      step={1}
                      value={[data.impact]}
                      onValueChange={(value) => setData('impact', value[0])}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Low impact</span>
                      <span>High impact</span>
                    </div>
                    {errors.impact && (
                      <p className="text-sm text-destructive flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4" />
                        {errors.impact}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="attachments">Attachments</Label>
                    <Input
                      id="attachments"
                      type="file"
                      onChange={handleAttachmentChange}
                      multiple
                      className="cursor-pointer"
                    />
                    <p className="text-xs text-muted-foreground">
                      You can upload multiple files (images, PDFs, documents). Max size: 10MB each.
                    </p>
                    {errors.attachments && (
                      <p className="text-sm text-destructive flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4" />
                        {errors.attachments}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="mt-8 flex justify-end">
                  <Button 
                    type="submit" 
                    disabled={processing}
                    className="min-w-32"
                  >
                    {processing ? 'Submitting...' : 'Report Fault'}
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