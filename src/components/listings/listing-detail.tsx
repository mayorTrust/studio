'use client';

import type { Listing, Bid } from '@/lib/types';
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
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  addDoc,
  collection,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  doc,
  getDoc
} from 'firebase/firestore';
import { useFirestore, useUser } from '@/firebase';
import { formatDistanceToNow } from 'date-fns';
import { Loader2, Heart, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { UserProfile } from '@/lib/types';

interface ListingDetailProps {
  initialListing: Listing;
  initialBids: Bid[];
}

export function ListingDetail({ initialListing, initialBids }: ListingDetailProps) {
  const [listing] = useState(initialListing);
  const [bids, setBids] = useState<Bid[]>(initialBids);
  const [bidAmount, setBidAmount] = useState<number | ''>('');
  const [loadingBid, setLoadingBid] = useState(false);
  const { user, isUserLoading } = useUser();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const firestore = useFirestore();
  
  const highestBid = bids.length > 0 ? Math.max(...bids.map(b => b.amount)) : listing.price;

  useEffect(() => {
    if (!firestore) return;
    const bidsRef = collection(firestore, 'listings', listing.id, 'bids');
    const q = query(bidsRef, orderBy('timestamp', 'desc'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const newBids: Bid[] = [];
      querySnapshot.forEach((doc) => {
        newBids.push({ id: doc.id, ...doc.data() } as Bid);
      });
      setBids(newBids);
    }, (error) => {
        console.error("Error fetching bids: ", error);
    });

    return () => unsubscribe();
  }, [listing.id, firestore]);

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

  const handleBidSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !userProfile) {
      toast({
        variant: 'destructive',
        title: 'Authentication required',
        description: 'You must be logged in to place a bid.',
      });
      router.push('/login');
      return;
    }

    if (typeof bidAmount !== 'number' || bidAmount <= highestBid) {
      toast({
        variant: 'destructive',
        title: 'Invalid Bid',
        description: `Your bid must be higher than the current price of $${highestBid.toLocaleString()}.`,
      });
      return;
    }

    setLoadingBid(true);
    try {
      const bidsRef = collection(firestore, 'listings', listing.id, 'bids');
      await addDoc(bidsRef, {
        userId: user.uid,
        userDisplayName: userProfile.displayName || 'Anonymous',
        amount: bidAmount,
        timestamp: serverTimestamp(),
      });
      toast({
        title: 'Bid Placed!',
        description: `Your bid of $${bidAmount.toLocaleString()} has been submitted.`,
      });
      setBidAmount('');
    } catch (error) {
      console.error('Error placing bid:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'There was a problem placing your bid.',
      });
    } finally {
      setLoadingBid(false);
    }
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
              <CardTitle>Place Your Bid</CardTitle>
              <CardDescription>The current price is shown below. Place a higher bid to win!</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold mb-4">${highestBid.toLocaleString()}</div>
              {listing.status === 'available' ? (
                <form onSubmit={handleBidSubmit} className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="bid-amount">Your Bid</Label>
                    <div className="flex gap-2">
                      <Input
                        id="bid-amount"
                        type="number"
                        placeholder={`$${(highestBid + 10).toLocaleString()}`}
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value === '' ? '' : Number(e.target.value))}
                        className="flex-1"
                        min={highestBid + 1}
                      />
                      <Button type="submit" disabled={loadingBid || isUserLoading}>
                        {loadingBid ? <Loader2 className="animate-spin" /> : 'Place Bid'}
                      </Button>
                    </div>
                  </div>
                </form>
              ) : (
                <p className="font-semibold text-destructive">This listing is {listing.status}. Bidding is closed.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      <div className="mt-16">
        <h2 className="text-3xl font-bold font-headline mb-6 text-center">Bidding History</h2>
        <Card>
          <CardContent className="pt-6">
            <ul className="space-y-4">
              {bids.length > 0 ? (
                bids.map((bid) => (
                  <li key={bid.id} className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold">{bid.userDisplayName}</p>
                      <p className="text-sm text-muted-foreground">
                        {bid.timestamp ? formatDistanceToNow(new Date(bid.timestamp.seconds * 1000)) + ' ago' : 'just now'}
                      </p>
                    </div>
                    <p className="font-bold text-lg">${bid.amount.toLocaleString()}</p>
                  </li>
                ))
              ) : (
                <li className="text-center text-muted-foreground py-4">Be the first to bid!</li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
