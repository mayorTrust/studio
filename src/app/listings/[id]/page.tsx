'use client';
import type { Listing, Bid } from '@/lib/types';
import { notFound, useParams } from 'next/navigation';
import { ListingDetail } from '@/components/listings/listing-detail';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useDoc, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

function ListingDataContainer({ id }: { id: string }) {
  const firestore = useFirestore();

  const listingRef = useMemoFirebase(() => firestore && doc(firestore, 'listings', id), [firestore, id]);
  const { data: listing, isLoading: isListingLoading, error: listingError } = useDoc<Listing>(listingRef);

  const bidsQuery = useMemoFirebase(() => firestore && query(collection(firestore, 'listings', id, 'bids'), orderBy('timestamp', 'desc')), [firestore, id]);
  const { data: bids, isLoading: areBidsLoading, error: bidsError } = useCollection<Bid>(bidsQuery);
  
  if (isListingLoading || areBidsLoading) {
    return (
        <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            <div>
                <Skeleton className="aspect-video w-full rounded-lg" />
            </div>
            <div className="space-y-6">
                <div className='space-y-2'>
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-12 w-3/4" />
                    <Skeleton className="h-6 w-1/3" />
                </div>
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>
        </div>
      </div>
    );
  }

  // Handle case where document does not exist, but also check mock data.
  if (!listing) {
     const mockListingData = PlaceHolderImages.find(p => p.id === id);
     if (mockListingData) {
        const i = parseInt(mockListingData.id) - 1;
        const mockListing : Listing = {
          id: mockListingData.id,
          name: ['Buddy', 'Lucy', 'Max', 'Daisy', 'Rocky', 'Zoe'][i] || 'Pup',
          breed: ['Golden Retriever', 'Corgi', 'French Bulldog', 'Siberian Husky', 'Dachshund', 'Poodle'][i] || 'Mixed',
          age: (i + 1) * 2,
          price: 1200 + i * 150,
          status: 'available',
          imageUrls: [mockListingData.imageUrl, ...PlaceHolderImages.slice(0,2).map(p=>p.imageUrl)],
          breederId: 'mock-breeder-id',
          healthInfo: { vaccinated: true, dewormed: true, notes: "All shots up to date." },
          createdAt: new Date() as any, // Mock, so no real timestamp
          description: `This is a wonderful ${['Golden Retriever', 'Corgi', 'French Bulldog', 'Siberian Husky', 'Dachshund', 'Poodle'][i] || 'Mixed'} with a playful and friendly personality. Great with kids and other pets. Looking for a forever home!`
        };
        return <ListingDetail initialListing={mockListing} initialBids={[]} />;
     }
     // If no mock data either, then it's a 404.
     notFound();
  }
  
  return <ListingDetail initialListing={listing} initialBids={bids || []} />;
}


export default function ListingDetailPage() {
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  return <ListingDataContainer id={id} />;
}
