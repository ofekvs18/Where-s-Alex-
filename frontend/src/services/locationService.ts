import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../config/firebase';
import { LocationResponse } from '../types';

export const updateLocation = async (
  userId: string,
  latitude: number,
  longitude: number
): Promise<void> => {
  try {
    const userRef = doc(db, 'users', userId);

    await updateDoc(userRef, {
      location: {
        latitude,
        longitude,
        timestamp: Date.now(),
      },
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating location:', error);
    throw error;
  }
};

export const updateRadius = async (
  userId: string,
  radiusMeters: number
): Promise<void> => {
  try {
    const userRef = doc(db, 'users', userId);

    await updateDoc(userRef, {
      radiusMeters,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating radius:', error);
    throw error;
  }
};

export const getGroupLocations = async (
  groupId: string
): Promise<LocationResponse[]> => {
  try {
    const getGroupLocationsFunction = httpsCallable<
      { groupId: string },
      { locations: LocationResponse[] }
    >(functions, 'getGroupLocations');

    const result = await getGroupLocationsFunction({ groupId });
    return result.data.locations;
  } catch (error) {
    console.error('Error getting group locations:', error);
    throw error;
  }
};

export const getUserLocation = async (
  targetUserId: string
): Promise<LocationResponse> => {
  try {
    const getUserLocationFunction = httpsCallable<
      { targetUserId: string },
      LocationResponse
    >(functions, 'getUserLocation');

    const result = await getUserLocationFunction({ targetUserId });
    return result.data;
  } catch (error) {
    console.error('Error getting user location:', error);
    throw error;
  }
};
