import type { Listing } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const MOCK_NAMES = ['Buddy', 'Lucy', 'Max', 'Daisy', 'Rocky', 'Zoe', 'Charlie', 'Molly', 'Toby', 'Maggie', 'Bear', 'Sadie', 'Duke', 'Chloe', 'Jack', 'Sophie'];
const MOCK_BREEDS = ['Golden Retriever', 'Corgi', 'French Bulldog', 'Siberian Husky', 'Dachshund', 'Poodle', 'German Shepherd', 'Beagle', 'Boxer', 'Labrador'];

function pseudoRandom(seed: number) {
    let value = seed;
    return function() {
        value = (value * 9301 + 49297) % 233280;
        return value / 233280;
    }
}

export function generateMockListings(count: number): Listing[] {
  const listings: Listing[] = [];
  const usedImages = new Set<string>();

  // Use a fixed seed for consistent "random" generation
  const rng = pseudoRandom(12345);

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
    
    const nameIndex = Math.floor(rng() * MOCK_NAMES.length);
    const breedIndex = Math.floor(rng() * MOCK_BREEDS.length);

    listings.push({
      id: String(i + 1),
      name: MOCK_NAMES[nameIndex],
      breed: MOCK_BREEDS[breedIndex],
      age: Math.floor(rng() * 24) + 2, // 2 to 25 months
      price: Math.floor(rng() * 2000) + 500, // 500 to 2499
      status: 'available',
      imageUrls: [imageUrl],
      breederId: `mock-breeder-${i}`,
      healthInfo: { 
          vaccinated: rng() > 0.3, 
          dewormed: rng() > 0.2, 
          notes: 'A healthy and happy puppy.' 
      },
      createdAt: new Date() as any, // Mock data, so no real timestamp
      description: `This is a wonderful ${MOCK_BREEDS[breedIndex]} with a playful and friendly personality. Great with kids and other pets. Looking for a forever home!`
    });
  }
  return listings;
}
