'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { CreditCard, ShoppingBag, User as UserIcon } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

function UserProfileDetails() {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user || !userProfile) {
    return (
      <div className="space-y-10">
        <div className="flex items-center space-x-4">
          <Skeleton className="h-24 w-24 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-5 w-64" />
          </div>
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('');
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <Avatar className="h-24 w-24 border-2 border-primary">
          <AvatarImage src={user.photoURL || undefined} alt={userProfile.displayName || 'User'} />
          <AvatarFallback className="text-3xl">{getInitials(userProfile.displayName)}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-4xl font-bold font-headline">{userProfile.displayName}</h1>
          <p className="text-lg text-muted-foreground">{userProfile.email}</p>
          <span className="mt-2 inline-block rounded-full bg-secondary px-3 py-1 text-sm font-medium capitalize text-secondary-foreground">
            {userProfile.role}
          </span>
        </div>
      </div>
      
      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center gap-4">
             <UserIcon className="h-8 w-8 text-primary" />
            <div>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Manage your personal details.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Button disabled>Edit Profile</Button>
            <p className="text-xs text-muted-foreground mt-2">Editing coming soon.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center gap-4">
            <CreditCard className="h-8 w-8 text-primary" />
            <div>
              <CardTitle>Payment Details</CardTitle>
              <CardDescription>Add or update your payment methods.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Button disabled>Add Payment Method</Button>
             <p className="text-xs text-muted-foreground mt-2">Not yet implemented.</p>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-3xl font-bold font-headline mb-6 flex items-center gap-3"><ShoppingBag/> Active Orders</h2>
         <Card>
            <CardContent className="pt-6">
                <div className="text-center text-muted-foreground py-8">
                    <p>You have no active orders.</p>
                    <p>Ready to find a new friend?</p>
                    <Button asChild variant="link" className="mt-2"><a href="/listings">Browse Listings</a></Button>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}


export default function ProfilePage() {
    return (
        <div className="container mx-auto max-w-4xl px-4 py-12">
            <UserProfileDetails />
        </div>
    );
}
