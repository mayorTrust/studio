import { collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Listing } from '@/lib/types';
import { ListingGrid } from '@/components/listings/listing-grid';
import { PlaceHolderImages } from '@/lib/placeholder-images';

async function getAllListings(): Promise<Listing[]> {
  try {
    const listingsRef = collection(db, 'listings');
    const q = query(listingsRef, where('status', '==', 'available'));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      const mockListings: Listing[] = PlaceHolderImages.map((p, i) => ({
        id: p.id,
        name: ['Buddy', 'Lucy', 'Max', 'Daisy', 'Rocky', 'Zoe'][i] || 'Pup',
        breed: ['Golden Retriever', 'Corgi', 'French Bulldog', 'Siberian Husky', 'Dachshund', 'Poodle'][i] || 'Mixed',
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
    return [];
  }
}

export default async function ListingsPage() {
  const listings = await getAllListings();

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold font-headline mb-8 text-center">Meet Your Future Friend</h1>
      <ListingGrid listings={listings} />
    </div>
  );
}
