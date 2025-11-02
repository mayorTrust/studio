import Link from 'next/link';
import { PawPrint } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t">
      <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 py-8 md:h-24 md:flex-row md:py-0">
        <div className="flex flex-col items-center gap-4 px-8 md:flex-row md:gap-2 md:px-0">
          <PawPrint className="h-6 w-6" />
          <p className="text-center text-sm leading-loose md:text-left">
            Built by your friendly neighborhood AI.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} PawPals Inc.</p>
        </div>
      </div>
    </footer>
  );
}
