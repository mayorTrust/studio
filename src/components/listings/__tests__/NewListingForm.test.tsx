import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { NewListingForm } from '../new-listing-form';
import { useFirestore } from '@/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// Mock the hooks and firebase functions that are used in the component
const useFirestoreMock = useFirestore as jest.Mock;
const addDocMock = addDoc as jest.Mock;
const collectionMock = collection as jest.Mock;
const serverTimestampMock = serverTimestamp as jest.Mock;
const getStorageMock = getStorage as jest.Mock;
const refMock = ref as jest.Mock;
const uploadBytesMock = uploadBytes as jest.Mock;
const getDownloadURLMock = getDownloadURL as jest.Mock;

describe('NewListingForm', () => {
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();

    // Provide mock implementations
    useFirestoreMock.mockReturnValue({}); // Mock firestore instance
    getStorageMock.mockReturnValue({}); // Mock storage instance
    collectionMock.mockReturnValue({}); // Mock collection reference
    serverTimestampMock.mockReturnValue('mock-timestamp');
    
    // Mock the image upload flow
    uploadBytesMock.mockResolvedValue({ ref: 'mock-ref' });
    getDownloadURLMock.mockResolvedValue('http://mock-url.com/image.jpg');
    
    // Mock the firestore document creation
    addDocMock.mockResolvedValue({ id: 'new-doc-id' });

    // Mock window.URL.createObjectURL
    window.URL.createObjectURL = jest.fn(() => 'blob:http://localhost/mock-preview-url');
    window.URL.revokeObjectURL = jest.fn();
  });

  it('should capture form data, upload images, and save the listing to Firestore', async () => {
    render(<NewListingForm breederId="test-breeder-123" />);

    // 1. Check that data is gotten from the form
    fireEvent.change(screen.getByLabelText(/Puppy's Name/i), { target: { value: 'Fido' } });
    fireEvent.change(screen.getByLabelText(/Breed/i), { target: { value: 'Corgi' } });
    fireEvent.change(screen.getByLabelText(/Age \(in months\)/i), { target: { value: '3' } });
    fireEvent.change(screen.getByLabelText(/Price \(\$\)/i), { target: { value: '1500' } });
    fireEvent.change(screen.getByLabelText(/Description/i), { target: { value: 'A very good and fluffy boy.' } });
    
    // Find the checkbox by its role and associated label text
    fireEvent.click(screen.getByRole('checkbox', { name: /Vaccinated/i }));
    
    // Simulate file upload
    const imageFile = new File(['(⌐□_□)'], 'fido.png', { type: 'image/png' });
    // The input is visually hidden, but querySelector can find it.
    const fileInput = screen.getByLabelText(/Puppy Photos/i).querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(fileInput, { target: { files: [imageFile] } });

    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: /Create Listing/i }));

    // Wait for async operations to complete
    await waitFor(() => {
      // 2. Test if the image was uploaded successfully
      expect(uploadBytesMock).toHaveBeenCalledTimes(1);
      expect(uploadBytesMock).toHaveBeenCalledWith(expect.any(Object), imageFile);
      expect(getDownloadURLMock).toHaveBeenCalledTimes(1);
    });

    // 3. Test that the data is sent to Firebase
    await waitFor(() => {
      expect(addDocMock).toHaveBeenCalledTimes(1);
      
      const expectedListingData = {
        breederId: 'test-breeder-123',
        name: 'Fido',
        breed: 'Corgi',
        age: 3,
        price: 1500, // Ensure this is a number to match coercion
        description: 'A very good and fluffy boy.',
        imageUrls: ['http://mock-url.com/image.jpg'],
        healthInfo: {
          vaccinated: true,
          dewormed: false, // was not clicked
          notes: '',
        },
        status: 'available',
        createdAt: 'mock-timestamp',
      };
      
      // Check if addDoc was called with the data we expect
      expect(addDocMock).toHaveBeenCalledWith(expect.any(Object), expectedListingData);
    });
  });
});
