import { doc, getDoc, collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Listing, Bid } from '@/lib/types';
import { notFound } from 'next/navigation';
import { ListingDetail } from '@/components/listings/listing-detail';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Timestamp } from 'firebase/firestore';

async function getListingData(id: string) {
  const docRef = doc(db, 'listings', id);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    // Check for mock data
    const mockListing = PlaceHolderImages.find(p => p.id === id);
    if(mockListing) {
      const i = parseInt(mockListing.id) - 1;
      return {
        listing: {
          id: mockListing.id,
          name: ['Buddy', 'Lucy', 'Max', 'Daisy', 'Rocky', 'Zoe'][i] || 'Pup',
          breed: ['Golden Retriever', 'Corgi', 'French Bulldog', 'Siberian Husky', 'Dachshund', 'Poodle'][i] || 'Mixed',
          age: (i + 1) * 2,
          price: 1200 + i * 150,
          status: 'available',
          imageUrls: [mockListing.imageUrl, ...PlaceHolderImages.slice(0,2).map(p=>p.imageUrl)],
          breederId: 'mock-breeder-id',
          healthInfo: { vaccinated: true, dewormed: true, notes: "All shots up to date." },
          createdAt: Timestamp.now(),
          description: `This is a wonderful ${['Golden Retriever', 'Corgi', 'French Bulldog', 'Siberian Husky', 'Dachshund', 'Poodle'][i] || 'Mixed'} with a playful and friendly personality. Great with kids and other pets. Looking for a forever home!`
        } as Listing,
        bids: [] as Bid[]
      }
    }
    return null;
  }

  const listing = { id: docSnap.id, ...docSnap.data() } as Listing;
  
  const bidsRef = collection(db, 'listings', id, 'bids');
  const q = query(bidsRef, orderBy('timestamp', 'desc'));
  const bidsSnapshot = await getDocs(q);
  const bids = bidsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bid));
  
  return { listing, bids };
}


export default async function ListingDetailPage({ params }: { params: { id: string } }) {
  const data = await getListingData(params.id);

  if (!data) {
    notFound();
  }

  return <ListingDetail initialListing={data.listing} initialBids={data.bids} />;
}
