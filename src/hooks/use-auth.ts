"use client";
import { useUser, useFirestore } from "@/firebase";
import type { UserProfile } from "@/lib/types";
import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";


export const useAuth = () => {
  const { user, isUserLoading, userError } = useUser();
  const firestore = useFirestore();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isUserLoading) {
      setLoading(true);
      return;
    }
    if (!user) {
      setUserProfile(null);
      setLoading(false);
      return;
    }
    
    if(!firestore) return;

    const userDocRef = doc(firestore, "users", user.uid);
    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        setUserProfile(docSnap.data() as UserProfile);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    }, (error) => {
        console.error("Error fetching user profile:", error);
        setUserProfile(null);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [user, isUserLoading, firestore]);

  return { user, userProfile, loading: loading || isUserLoading, error: userError };
};
