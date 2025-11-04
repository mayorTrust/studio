'use client';

import type { Listing, UserProfile } from '@/lib/types';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '../ui/button';
import { useToast } from '@/hooks/use-toast';
import { addDoc, collection, serverTimestamp, doc, getDoc, updateDoc } from 'firebase/firestore';
import { useFirestore, useUser, errorEmitter, FirestorePermissionError } from '@/firebase';
import { Loader2, Heart, ShieldCheck, ShoppingCart } from 'lucide-react';
import { useRouter } from 'next/navigation';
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


interface ListingDetailProps {
  initialListing: Listing;
}

export function ListingDetail({ initialListing }: ListingDetailProps) {
  const [listing, setListing] = useState(initialListing);
  const [loadingPurchase, setLoadingPurchase] = useState(false);
  const { user } = useUser();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();

  useEffect(() => {
    if (user && firestore) {
      getDoc(doc(firestore, "users", user.uid)).then(docSnap => {
        if(docSnap.exists()){
          setUserProfile(docSnap.data() as UserProfile)
        }
      })
    } else {
        setUserProfile(null);
    }
  }, [user, firestore])

  const handlePurchase = async () => {
    if (!user || !userProfile) {
      toast({
        variant: 'destructive',
        title: 'Authentication required',
        description: 'You must be logged in to purchase a listing.',
      });
      router.push('/login');
      return;
    }

    if (listing.status !== 'available') {
        toast({ variant: 'destructive', title: 'Not Available', description: 'This puppy is no longer available for purchase.' });
        return;
    }

    setLoadingPurchase(true);

    const orderData = {
      listingId: listing.id,
      buyerId: user.uid,
      sellerId: listing.breederId,
      totalAmount: listing.price,
      orderDate: serverTimestamp(),
    };
    const ordersRef = collection(firestore, 'orders');
    
    addDoc(ordersRef, orderData)
      .then(() => {
        const listingRef = doc(firestore, 'listings', listing.id);
        const listingUpdateData = { status: 'sold' };
        
        updateDoc(listingRef, listingUpdateData)
          .then(() => {
            setListing(prev => ({ ...prev, status: 'sold' }));
            toast({
              title: 'Congratulations!',
              description: `You've successfully purchased ${listing.name}. Check your profile for order details.`,
            });
            router.push('/profile');
          })
          .catch(async (error) => {
            console.error('Error updating listing status:', error);
            const permissionError = new FirestorePermissionError({
              path: `listings/${listing.id}`,
              operation: 'update',
              requestResourceData: listingUpdateData,
            });
            errorEmitter.emit('permission-error', permissionError);
            setLoadingPurchase(false);
          });
      })
      .catch(async (error) => {
        console.error('Error creating order:', error);
        const permissionError = new FirestorePermissionError({
          path: 'orders',
          operation: 'create',
          requestResourceData: orderData,
        });
        errorEmitter.emit('permission-error', permissionError);
        setLoadingPurchase(false);
      });
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        <div>
          <Carousel className="w-full">
            <CarouselContent>
              {listing.imageUrls.map((url, index) => (
                <CarouselItem key={index}>
                  <div className="aspect-video relative rounded-lg overflow-hidden">
                    <Image src={url} alt={`${listing.name} - image ${index + 1}`} fill className="object-cover" />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
        <div className="space-y-6">
          <div>
            <Badge variant="secondary" className="capitalize text-sm mb-2">{listing.breed}</Badge>
            <h1 className="text-4xl lg:text-5xl font-bold font-headline">{listing.name}</h1>
            <p className="text-lg text-muted-foreground mt-1">{listing.age} months old</p>
          </div>
          <p className="text-base leading-relaxed">{listing.description}</p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-primary" />
                <span>Friendly with kids</span>
            </div>
            <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <span>Vaccinated</span>
            </div>
             <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <span>Dewormed</span>
            </div>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Ready for a New Home</CardTitle>
              <CardDescription>Complete your family with this adorable puppy.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-4xl font-bold mb-4">${listing.price.toLocaleString()}</div>
                {listing.status === 'available' ? (
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button size="lg" className="w-full">
                                <ShoppingCart className="mr-2 h-5 w-5" />
                                Buy Now
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Confirm Your Purchase</AlertDialogTitle>
                            <AlertDialogDescription>
                                You are about to purchase <span className="font-bold">{listing.name}</span> for <span className="font-bold">${listing.price.toLocaleString()}</span>. This action is final. Are you sure you want to proceed?
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handlePurchase} disabled={loadingPurchase}>
                                {loadingPurchase ? <Loader2 className="animate-spin" /> : 'Confirm Purchase'}
                            </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                ) : (
                    <Button size="lg" className="w-full" disabled>
                        <Badge className="mr-2 absolute -top-2 -right-2">Sold</Badge>
                        Already Homed
                    </Button>
                )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
