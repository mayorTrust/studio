'use client';

import { NewListingForm } from '@/components/listings/new-listing-form';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { LayoutDashboard, List, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';


export default function AdminDashboardPage() {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || userProfile?.role !== 'admin')) {
      router.push('/');
    }
  }, [user, userProfile, loading, router]);


  if (loading || !user || userProfile?.role !== 'admin') {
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
        <h1 className="text-4xl font-bold font-headline flex items-center gap-3"><LayoutDashboard />Admin Dashboard</h1>
        <p className="text-muted-foreground">Welcome, {userProfile.displayName}! Create and manage listings from here.</p>
      </div>

       <div className="mb-8 flex gap-4">
          <Button asChild>
            <Link href="/admin/dashboard">
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Listing
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/listings">
              <List className="mr-2 h-4 w-4" />
              Manage Listings
            </Link>
          </Button>
        </div>
        
      <Card>
        <CardHeader>
          <CardTitle>Create New Listing</CardTitle>
          <CardDescription>Fill out the details below to add a new puppy to the marketplace.</CardDescription>
        </CardHeader>
        <CardContent>
          <NewListingForm breederId={user.uid} />
        </CardContent>
      </Card>
    </div>
  );
}
