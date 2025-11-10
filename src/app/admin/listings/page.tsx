'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { List, Trash2, Edit, AlertTriangle, ArrowLeft } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase, errorEmitter, FirestorePermissionError } from '@/firebase';
import { collection, deleteDoc, doc } from 'firebase/firestore';
import type { Listing } from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from '@/hooks/use-toast';
import { deleteObject, ref } from 'firebase/storage';
import { getStorage } from 'firebase/storage';

export default function ManageListingsPage() {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();
  const firestore = useFirestore();
  const storage = getStorage();
  const { toast } = useToast();

  const listingsQuery = useMemoFirebase(
    () => firestore && collection(firestore, 'listings'),
    [firestore]
  );
  const { data: listings, isLoading: listingsLoading } = useCollection<Listing>(listingsQuery);

  useEffect(() => {
    if (!loading && (!user || userProfile?.role !== 'admin')) {
      router.push('/');
    }
  }, [user, userProfile, loading, router]);
  
  const handleDelete = (listing: Listing) => {
    if(!firestore) return;
    
    const listingDocRef = doc(firestore, 'listings', listing.id);
    
    // Delete firestore document first, then handle images in the success case.
    deleteDoc(listingDocRef)
      .then(() => {
        // If Firestore deletion is successful, then delete images from storage.
        for (const imageUrl of listing.imageUrls) {
          const imageRef = ref(storage, imageUrl);
          deleteObject(imageRef).catch(err => {
            // Log a warning if an image can't be deleted, but don't block the UI flow.
            console.warn("Could not delete image, it might not exist:", err);
          });
        }

        toast({
          title: "Listing Deleted",
          description: `${listing.name} has been removed from the marketplace.`,
        });
      })
      .catch((error) => {
        // If Firestore deletion fails, it's likely a permission error.
        console.error("Error deleting listing document:", error);
        const permissionError = new FirestorePermissionError({
          path: `listings/${listing.id}`,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  }

  const sortedListings = useMemo(() => {
    if (!listings) return [];
    // Ensure createdAt exists and is a Timestamp before sorting
    return [...listings].sort((a, b) => {
        const timeA = a.createdAt?.toDate?.()?.getTime() || 0;
        const timeB = b.createdAt?.toDate?.()?.getTime() || 0;
        return timeB - timeA;
    });
  }, [listings]);

  if (loading || listingsLoading || !user || userProfile?.role !== 'admin') {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="space-y-4">
          <Skeleton className="h-10 w-1/2" />
          <Skeleton className="h-6 w-3/4" />
          <div className="pt-8 space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold font-headline flex items-center gap-3"><List />Manage Listings</h1>
        <p className="text-muted-foreground">Edit, view, or delete existing puppy listings.</p>
      </div>
       <div className="mb-8">
          <Button asChild variant="outline">
            <Link href="/admin/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Return to Dashboard
            </Link>
          </Button>
        </div>
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {sortedListings.length > 0 ? sortedListings.map(listing => (
              <div key={listing.id} className="flex items-center gap-4 border p-4 rounded-lg">
                <Image 
                  src={listing.imageUrls[0]}
                  width={80}
                  height={80}
                  alt={listing.name || 'listing image'}
                  className="rounded-md object-cover aspect-square"
                />
                <div className="flex-1">
                  <p className="font-bold">{listing.name}</p>
                  <p className="text-sm text-muted-foreground">{listing.breed} - ${listing.price}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" disabled>
                    <Edit className="h-4 w-4" />
                  </Button>
                   <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="destructive" size="icon">
                              <Trash2 className="h-4 w-4" />
                           </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle className="flex items-center gap-2"><AlertTriangle/>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the listing for <span className="font-bold">{listing.name}</span> and remove all associated images from storage.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(listing)}>
                                Yes, delete listing
                            </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
              </div>
            )) : (
              <p className="text-center text-muted-foreground py-8">No listings found.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
