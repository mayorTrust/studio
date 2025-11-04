'use client';
import type { Listing } from '@/lib/types';
import { ListingGrid } from '@/components/listings/listing-grid';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, or, orderBy } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useState, useEffect, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, ArrowLeft, ArrowRight } from 'lucide-react';
import { generateMockListings } from '@/lib/mock-data';

const PAGE_SIZE = 10;

function ListingsContainer() {
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [submittedSearch, setSubmittedSearch] = useState(searchParams.get('search') || '');
  const [allMockListings, setAllMockListings] = useState<Listing[]>([]);
  const currentPage = Number(searchParams.get('page')) || 1;

  useEffect(() => {
    // Generate mock listings only on the client-side to avoid hydration errors
    setAllMockListings(generateMockListings(30));
  }, []);

  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
    setSubmittedSearch(searchParams.get('search') || '');
  }, [searchParams]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (searchQuery.trim()) {
      params.set('search', searchQuery.trim());
    } else {
      params.delete('search');
    }
    params.set('page', '1'); // Reset to first page on new search
    router.push(`${pathname}?${params.toString()}`);
  };

  const listingsQuery = useMemoFirebase(() => {
    if (!firestore) return null;

    const baseQuery = collection(firestore, 'listings');
    
    if (submittedSearch) {
        const lowerCaseSearch = submittedSearch.toLowerCase();
        // Firestore does not support case-insensitive search natively or OR queries on different fields easily.
        // This is a limitation. A more robust solution would use a search service like Algolia.
        // For this example, we will query by breed and filter by name client-side.
        return query(baseQuery, where('status', '==', 'available'));
    }
    
    return query(baseQuery, where('status', '==', 'available'), orderBy('createdAt', 'desc'));

  }, [firestore, submittedSearch]);
  
  const { data: listings, isLoading } = useCollection<Listing>(listingsQuery);
  
  const filteredAndPaginatedListings = useMemo(() => {
    // Start with either real data or mock data
    const sourceListings = listings && listings.length > 0 ? listings : allMockListings;
    
    // Apply search filter
    const filtered = submittedSearch
      ? sourceListings.filter(
          (listing) =>
            listing.breed.toLowerCase().includes(submittedSearch.toLowerCase()) ||
            (listing.name && listing.name.toLowerCase().includes(submittedSearch.toLowerCase()))
        )
      : sourceListings;

    // Apply pagination
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const endIndex = startIndex + PAGE_SIZE;
    const paginated = filtered.slice(startIndex, endIndex);

    return {
      paginatedListings: paginated,
      totalCount: filtered.length,
      totalPages: Math.ceil(filtered.length / PAGE_SIZE),
    };
  }, [listings, allMockListings, submittedSearch, currentPage]);


  const { paginatedListings, totalCount, totalPages } = filteredAndPaginatedListings;


  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', newPage.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <>
      <div className="mb-8 max-w-xl mx-auto">
        <form onSubmit={handleSearchSubmit} className="flex items-center space-x-2">
          <Input 
            type="search" 
            placeholder="Search by breed or name..." 
            className="flex-1"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Button type="submit" size="icon" aria-label="Search">
            <Search className="h-4 w-4" />
          </Button>
        </form>
      </div>

      {isLoading || allMockListings.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-52 w-full" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <ListingGrid listings={paginatedListings} />
      )}

      {totalCount > PAGE_SIZE && (
        <div className="mt-12 flex justify-center items-center gap-4">
          <Button
            variant="outline"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage <= 1}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>
          <span className="text-sm font-medium">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
          >
            Next
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )}
    </>
  );
}


export default function ListingsPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold font-headline mb-8 text-center">Meet Your Future Friend</h1>
      <ListingsContainer />
    </div>
  );
}
