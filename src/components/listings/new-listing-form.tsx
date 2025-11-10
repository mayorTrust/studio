'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { getStorage } from 'firebase/storage';
import { Loader2, Upload } from 'lucide-react';
import Image from 'next/image';

const formSchema = z.object({
  name: z.string().min(2, 'Name is too short'),
  breed: z.string().min(3, 'Breed is required'),
  age: z.coerce.number().int().positive('Age must be a positive number'),
  price: z.coerce.number().positive('Price must be a positive number'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  vaccinated: z.boolean().default(false),
  dewormed: z.boolean().default(false),
  healthNotes: z.string().optional(),
  images: z.custom<FileList>().refine(files => files && files.length > 0, 'At least one image is required.'),
});

interface NewListingFormProps {
  breederId: string;
}

export function NewListingForm({ breederId }: NewListingFormProps) {
  const [loading, setLoading] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const storage = getStorage();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      breed: '',
      age: 0,
      price: 0,
      description: '',
      vaccinated: false,
      dewormed: false,
      healthNotes: '',
    },
  });
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newPreviews = Array.from(files).map(file => URL.createObjectURL(file));
      setImagePreviews(newPreviews);
      form.setValue('images', files);
    } else {
      setImagePreviews([]);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore || !storage) return;
    setLoading(true);

    try {
        const imageUrls: string[] = [];
        // Use Promise.all to upload all images in parallel
        await Promise.all(
          Array.from(values.images).map(async (file) => {
            const storageRef = ref(storage, `listings/${breederId}/${Date.now()}-${file.name}`);
            const snapshot = await uploadBytes(storageRef, file);
            const downloadURL = await getDownloadURL(snapshot.ref);
            imageUrls.push(downloadURL);
          })
        );

        const listingData = {
            breederId,
            name: values.name,
            breed: values.breed,
            age: values.age,
            price: values.price,
            description: values.description,
            imageUrls,
            healthInfo: {
                vaccinated: values.vaccinated,
                dewormed: values.dewormed,
                notes: values.healthNotes,
            },
            status: 'available' as const,
            createdAt: serverTimestamp(),
        };

        const docRef = await addDoc(collection(firestore, 'listings'), listingData);
        
        toast({
            title: 'Listing Created!',
            description: 'Your puppy is now listed for adoption.',
        });
        
        // Use the admin listings page if it's an admin, otherwise go to detail page
        if (router) {
            router.push(`/admin/listings`);
        } else {
            router.push(`/listings/${docRef.id}`);
        }

    } catch (error) {
        console.error("Operation failed:", error);
        
        // This is a generic catch block. We check if the error might be a Firestore one.
        // A more specific check could be `if (error.code && error.code.startsWith('permission-denied'))`
        if (error instanceof Error && 'code' in error) {
            // It's likely a Firestore permission error, let's emit it.
             const permissionError = new FirestorePermissionError({
                path: 'listings',
                operation: 'create',
                requestResourceData: "See form values, images were uploaded separately",
            });
            errorEmitter.emit('permission-error', permissionError);
        } else {
            toast({
                variant: 'destructive',
                title: 'Operation Failed',
                description: 'Could not create the listing. Please check the console for details.',
            });
        }
    } finally {
        setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid md:grid-cols-2 gap-8">
            <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Puppy's Name</FormLabel><FormControl><Input placeholder="e.g. Buddy" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="breed" render={({ field }) => (
                <FormItem><FormLabel>Breed</FormLabel><FormControl><Input placeholder="e.g. Golden Retriever" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="age" render={({ field }) => (
                <FormItem><FormLabel>Age (in months)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="price" render={({ field }) => (
                <FormItem><FormLabel>Price ($)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
        </div>

        <FormField control={form.control} name="description" render={({ field }) => (
            <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea placeholder="Tell everyone about this lovely pup..." {...field} /></FormControl><FormMessage /></FormMessage></FormItem>
        )} />
        
        <div>
          <h3 className="text-lg font-medium">Health Information</h3>
          <div className="space-y-2 mt-2">
            <FormField control={form.control} name="vaccinated" render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><div className="space-y-1 leading-none"><FormLabel>Vaccinated</FormLabel></div></FormItem>
            )} />
            <FormField control={form.control} name="dewormed" render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><div className="space-y-1 leading-none"><FormLabel>Dewormed</FormLabel></div></FormItem>
            )} />
             <FormField control={form.control} name="healthNotes" render={({ field }) => (
                <FormItem><FormLabel className="mt-4">Additional Health Notes</FormLabel><FormControl><Textarea placeholder="Any other health details..." {...field} /></FormControl><FormMessage /></FormItem>
            )} />
          </div>
        </div>

        <FormField
          control={form.control}
          name="images"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Puppy Photos</FormLabel>
              <FormControl>
                <div className="flex items-center justify-center w-full">
                  <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
                      <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                      <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 10MB</p>
                    </div>
                    <Input id="dropzone-file" type="file" className="hidden" multiple onChange={handleImageChange} accept="image/*" />
                  </label>
                </div> 
              </FormControl>
              <FormDescription>You can upload multiple images for the listing.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        {imagePreviews.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {imagePreviews.map((src, index) => (
              <div key={index} className="relative aspect-video rounded-md overflow-hidden">
                <Image src={src} alt={`Preview ${index}`} fill className="object-cover"/>
              </div>
            ))}
          </div>
        )}

        <Button type="submit" disabled={loading} size="lg" className="w-full md:w-auto">
          {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait...</> : 'Create Listing'}
        </Button>
      </form>
    </Form>
  );
}
