import type { Listing } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const MOCK_NAMES = ['Buddy', 'Lucy', 'Max', 'Daisy', 'Rocky', 'Zoe', 'Charlie', 'Molly', 'Toby', 'Maggie', 'Bear', 'Sadie', 'Duke', 'Chloe', 'Jack', 'Sophie'];
const MOCK_BREEDS = ['Golden Retriever', 'Corgi', 'French Bulldog', 'Siberian Husky', 'Dachshund', 'Poodle', 'German Shepherd', 'Beagle', 'Boxer', 'Labrador'];

export function generateMockListings(count: number): Listing[] {
  const listings: Listing[] = [];
  const usedImages = new Set<string>();

  for (let i = 0; i < count; i++) {
    const placeholderIndex = i % PlaceHolderImages.length;
    const placeholder = PlaceHolderImages[placeholderIndex];
    
    // Ensure unique image per listing if possible
    let imageUrl = placeholder.imageUrl;
    let attempt = 0;
    while(usedImages.has(imageUrl) && attempt < PlaceHolderImages.length) {
        const nextIndex = (placeholderIndex + attempt + 1) % PlaceHolderImages.length;
        imageUrl = PlaceHolderImages[nextIndex].imageUrl;
        attempt++;
    }
    usedImages.add(imageUrl);
    
    const nameIndex = Math.floor(Math.random() * MOCK_NAMES.length);
    const breedIndex = Math.floor(Math.random() * MOCK_BREEDS.length);

    listings.push({
      id: String(i + 1),
      name: MOCK_NAMES[nameIndex],
      breed: MOCK_BREEDS[breedIndex],
      age: Math.floor(Math.random() * 24) + 2, // 2 to 25 months
      price: Math.floor(Math.random() * 2000) + 500, // 500 to 2499
      status: 'available',
      imageUrls: [imageUrl],
      breederId: `mock-breeder-${i}`,
      healthInfo: { 
          vaccinated: Math.random() > 0.3, 
          dewormed: Math.random() > 0.2, 
          notes: 'A healthy and happy puppy.' 
      },
      createdAt: new Date() as any, // Mock data, so no real timestamp
      description: `This is a wonderful ${MOCK_BREEDS[breedIndex]} with a playful and friendly personality. Great with kids and other pets. Looking for a forever home!`
    });
  }
  return listings;
}
