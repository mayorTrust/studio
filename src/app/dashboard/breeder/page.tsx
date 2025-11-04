'use client';

import { NewListingForm } from '@/components/listings/new-listing-form';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { doc, getDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import type { UserProfile } from '@/lib/types';


export default function BreederDashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (isUserLoading) return;
    if (!user) {
      router.push('/');
      return;
    }

    const userDocRef = doc(firestore, "users", user.uid);
    getDoc(userDocRef).then(docSnap => {
      if (docSnap.exists()) {
        const profile = docSnap.data() as UserProfile
        setUserProfile(profile);
        if (profile.role !== 'breeder') {
          router.push('/');
        }
      } else {
        router.push('/');
      }
      setProfileLoading(false);
    }).catch(() => {
        router.push('/');
        setProfileLoading(false);
    })

  }, [user, isUserLoading, router, firestore]);

  const loading = isUserLoading || profileLoading;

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
