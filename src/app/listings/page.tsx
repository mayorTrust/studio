'use client';
import type { Listing } from '@/lib/types';
import { ListingGrid } from '@/components/listings/listing-grid';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

function ListingsContainer() {
  const firestore = useFirestore();
  const listingsQuery = useMemoFirebase(
    () => firestore && query(collection(firestore, 'listings'), where('status', '==', 'available')),
    [firestore]
  );
  const { data: listings, isLoading } = useCollection<Listing>(listingsQuery);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-52 w-full" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  const displayListings = listings?.length ? listings : PlaceHolderImages.map((p, i) => ({
    id: p.id,
    name: ['Buddy', 'Lucy', 'Max', 'Daisy', 'Rocky', 'Zoe'][i] || 'Pup',
    breed: ['Golden Retriever', 'Corgi', 'French Bulldog', 'Siberian Husky', 'Dachshund', 'Poodle'][i] || 'Mixed',
    age: (i + 1) * 2,
    price: 1200 + i * 150,
    status: 'available',
    imageUrls: [p.imageUrl],
    breederId: 'mock-breeder-id',
    healthInfo: { vaccinated: true, dewormed: true },
    createdAt: new Date() as any, // Mock data, so no real timestamp
    description: 'A very good dog.'
  }));

  return <ListingGrid listings={displayListings} />;
}


export default function ListingsPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold font-headline mb-8 text-center">Meet Your Future Friend</h1>
      <ListingsContainer />
    </div>
  );
}
