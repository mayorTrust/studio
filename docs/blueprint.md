# **App Name**: PawPals

## Core Features:

- User Roles Setup: Sets up Firebase Authentication and creates a Cloud Function to assign user roles ('buyer', 'breeder', 'admin') on user creation.
- Homepage with Search: Displays a clean, modern homepage with a hero section, a search bar, and a grid layout of dog listings fetched from Firestore.
- Listings Page: Displays all available dog listings from the listings collection in Firestore at the /listings route.
- Listing Detail Page: Shows full details for a single dog on a dynamic page /[listingId], including images from Firebase Storage and bid history from the bids subcollection in Firestore. Implements Firestore onSnapshot listeners for bid history.
- Breeder Dashboard: A protected route at /dashboard/breeder for breeders to create new listings. It includes a form to upload images to Firebase Storage and create a document in the listings collection in Firestore.
- Real-time Bidding: Implement real-time bidding feature using Firestore onSnapshot listeners to automatically display the newest bids for adoption.

## Style Guidelines:

- Primary color: Warm beige (#F5ECCE) to evoke trust and friendliness.
- Background color: Light beige (#FBF8F1), a desaturated variant of the primary color, creating a calm backdrop.
- Accent color: Soft orange (#F9C784), an analogous hue to the primary color, to highlight calls to action and important information.
- Body and headline font: 'PT Sans', a modern yet warm sans-serif for headlines and body text.
- Use friendly, custom icons related to dogs and adoption. Keep the icon style consistent throughout the application.
- Use a clean, modern layout with Tailwind CSS. Ensure good spacing and readability across all pages.
- Implement basic Framer Motion page transitions for a smooth user experience. Include a simple 3D logo using React Three Fiber in the hero section.