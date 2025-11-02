import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Bone } from 'lucide-react';
import { ThreeLogo } from '@/components/three-logo';
import { collection, getDocs, limit, query, where, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Listing } from '@/lib/types';
import { ListingGrid } from '@/components/listings/listing-grid';
import { PlaceHolderImages } from '@/lib/placeholder-images';

async function getFeaturedListings(): Promise<Listing[]> {
  // In a real app, you'd fetch from Firebase.
  // For this prototype, we'll return mock data if Firestore is empty.
  try {
    const listingsRef = collection(db, 'listings');
    const q = query(listingsRef, where('status', '==', 'available'), limit(4));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      // Return mock data if Firestore is empty
      const mockListings: Listing[] = PlaceHolderImages.slice(0, 4).map((p, i) => ({
        id: p.id,
        name: ['Buddy', 'Lucy', 'Max', 'Daisy'][i],
        breed: ['Golden Retriever', 'Corgi', 'French Bulldog', 'Siberian Husky'][i],
        age: (i + 1) * 2,
        price: 1200 + i * 150,
        status: 'available',
        imageUrls: [p.imageUrl],
        breederId: 'mock-breeder-id',
        healthInfo: { vaccinated: true, dewormed: true },
        createdAt: Timestamp.now(),
        description: 'A very good dog.'
      }));
      return mockListings;
    }
    
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Listing));
  } catch (error) {
    console.error("Error fetching listings: ", error);
    return []; // Return empty on error
  }
}

export default async function HomePage() {
  const listings = await getFeaturedListings();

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
              <div className="w-full max-w-xl flex items-center space-x-2">
                <Input type="search" placeholder="Search by breed (e.g., Corgi)" className="flex-1" />
                <Button type="submit" size="icon" aria-label="Search">
                  <Search className="h-4 w-4" />
                </Button>
              </div>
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
          <ListingGrid listings={listings} />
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
