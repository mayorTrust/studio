'use client'
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Bone } from 'lucide-react';
import { ThreeLogo } from '@/components/three-logo';
import { collection, query, where, limit } from 'firebase/firestore';
import type { Listing } from '@/lib/types';
import { ListingGrid } from '@/components/listings/listing-grid';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { useState } from 'react';
import { useRouter } from 'next/navigation';


function FeaturedListings() {
  const firestore = useFirestore();

  const listingsQuery = useMemoFirebase(
    () => firestore && query(collection(firestore, 'listings'), where('status', '==', 'available'), limit(4)),
    [firestore]
  );
  const { data: listings, isLoading } = useCollection<Listing>(listingsQuery);
  
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-52 w-full" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  const displayListings = listings?.length ? listings : PlaceHolderImages.slice(0, 4).map((p, i) => ({
    id: p.id,
    name: ['Buddy', 'Lucy', 'Max', 'Daisy'][i],
    breed: ['Golden Retriever', 'Corgi', 'French Bulldog', 'Siberian Husky'][i],
    age: (i + 1) * 2,
    price: 1200 + i * 150,
    status: 'available',
    imageUrls: [p.imageUrl],
    breederId: 'mock-breeder-id',
    healthInfo: { vaccinated: true, dewormed: true, notes: "A very good dog." },
    createdAt: new Date() as any, // Mock data, so no real timestamp
    description: 'A very good dog.'
  }));

  return <ListingGrid listings={displayListings} />;
}

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/listings?search=${encodeURIComponent(searchQuery)}`);
    } else {
      router.push('/listings');
    }
  };

  return (
    <>
      <section className="relative w-full py-20 md:py-32 lg:py-40 overflow-hidden">
        <div className="container mx-auto px-4 text-center">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-10">
            <ThreeLogo />
          </div>
          <div className="relative z-10">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-headline tracking-tighter">
              Find Your New Best Friend
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
              The leading marketplace for adopting and bidding on your next furry companion, in real-time.
            </p>
            <div className="mt-8 flex flex-col items-center gap-4">
              <form onSubmit={handleSearch} className="w-full max-w-xl flex items-center space-x-2">
                <Input 
                  type="search" 
                  placeholder="Search by breed or name (e.g., Corgi)" 
                  className="flex-1"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Button type="submit" size="icon" aria-label="Search">
                  <Search className="h-4 w-4" />
                </Button>
              </form>
              <Button asChild>
                <Link href="/listings">
                  Browse All Pups <Bone className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 bg-accent/50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center font-headline mb-8">Pups Waiting For You</h2>
          <FeaturedListings />
          <div className="text-center mt-12">
            <Button asChild variant="outline">
              <Link href="/listings">View All Listings</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
