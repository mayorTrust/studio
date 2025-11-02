'use client';

import { NewListingForm } from '@/components/listings/new-listing-form';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function BreederDashboardPage() {
  const { userProfile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!userProfile || userProfile.role !== 'breeder')) {
      router.push('/');
    }
  }, [userProfile, loading, router]);

  if (loading || !userProfile || userProfile.role !== 'breeder') {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="space-y-4">
          <Skeleton className="h-10 w-1/2" />
          <Skeleton className="h-6 w-3/4" />
          <div className="pt-8">
            <Skeleton className="h-96 w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold font-headline">Breeder Dashboard</h1>
        <p className="text-muted-foreground">Welcome, {userProfile.displayName}! Add a new listing for your pups here.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Create New Listing</CardTitle>
          <CardDescription>Fill out the details below to list a new puppy for adoption.</CardDescription>
        </CardHeader>
        <CardContent>
          <NewListingForm breederId={userProfile.uid} />
        </CardContent>
      </Card>
    </div>
  );
}
