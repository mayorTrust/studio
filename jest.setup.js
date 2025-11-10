// Learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom'

// Mock useRouter
jest.mock('next/navigation', () => ({
    useRouter: () => ({
      push: jest.fn(),
      // Add other router methods if needed
    }),
    useParams: jest.fn(),
    usePathname: jest.fn(),
    useSearchParams: jest.fn(),
}));

// Mock Firebase services
jest.mock('firebase/storage', () => ({
    getStorage: jest.fn(),
    ref: jest.fn(),
    uploadBytes: jest.fn(),
    getDownloadURL: jest.fn(),
}));

jest.mock('firebase/firestore', () => ({
    getFirestore: jest.fn(),
    collection: jest.fn(),
    addDoc: jest.fn(),
    serverTimestamp: jest.fn(),
}));

// Mock the entire firebase module to provide mock context values
jest.mock('@/firebase', () => ({
    ...jest.requireActual('@/firebase'), // import and retain default exports
    useFirestore: jest.fn(),
    useAuth: jest.fn(),
}));
