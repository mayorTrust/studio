import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import type { Listing } from '@/lib/types';
import { Badge } from '../ui/badge';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const placeholderImage = PlaceHolderImages.find(p => p.id === listing.id) || PlaceHolderImages[0];
  const imageUrl = listing.imageUrls?.[0] || placeholderImage.imageUrl;

  return (
    <Link href={`/listings/${listing.id}`} className="group">
      <Card className="overflow-hidden transition-all duration-300 group-hover:shadow-lg group-hover:-translate-y-1">
        <CardContent className="p-0">
          <div className="aspect-[3/2] relative">
            <Image
              src={imageUrl}
              alt={listing.name || 'A cute dog'}
              fill
              className="object-cover"
              data-ai-hint={placeholderImage.imageHint}
            />
          </div>
          <div className="p-4">
            <div className="flex justify-between items-start">
              <h3 className="font-headline text-lg font-bold">{listing.name}</h3>
              <Badge variant="secondary" className="capitalize">{listing.status}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{listing.breed}</p>
            <p className="mt-2 font-semibold text-base">${listing.price.toLocaleString()}</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
