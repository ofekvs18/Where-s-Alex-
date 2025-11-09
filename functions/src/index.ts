import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { getDistance } from 'geolib';

admin.initializeApp();
const db = admin.firestore();

interface Location {
  latitude: number;
  longitude: number;
  timestamp: number;
}

interface UserData {
  username: string;
  email: string;
  radiusMeters: number;
  location?: Location;
}

interface LocationResponse {
  userId: string;
  username: string;
  location?: Location;
  isInRadius: boolean;
  distance?: number;
  hasLocation?: boolean;
}

/**
 * Get locations of all members in a group
 * Applies radius-based visibility for privacy
 */
export const getGroupLocations = functions.https.onCall(async (data, context) => {
  // Check authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { groupId } = data;
  const userId = context.auth.uid;

  if (!groupId) {
    throw new functions.https.HttpsError('invalid-argument', 'Group ID is required');
  }

  try {
    // Get group and verify membership
    const groupDoc = await db.collection('groups').doc(groupId).get();

    if (!groupDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Group not found');
    }

    const groupData = groupDoc.data();
    const members = groupData?.members || [];

    if (!members.includes(userId)) {
      throw new functions.https.HttpsError('permission-denied', 'You are not a member of this group');
    }

    // Get current user's location
    const currentUserDoc = await db.collection('users').doc(userId).get();
    const currentUser = currentUserDoc.data() as UserData;

    if (!currentUser?.location) {
      throw new functions.https.HttpsError('failed-precondition', 'You must share your location first');
    }

    const viewerLocation = currentUser.location;

    // Get all member data and calculate visibility
    const locationPromises = members.map(async (memberId: string) => {
      const memberDoc = await db.collection('users').doc(memberId).get();
      const memberData = memberDoc.data() as UserData;

      // User viewing their own location
      if (memberId === userId) {
        return {
          userId: memberId,
          username: memberData.username,
          location: currentUser.location,
          isInRadius: true,
          distance: 0,
        };
      }

      // Member hasn't shared location
      if (!memberData?.location) {
        return {
          userId: memberId,
          username: memberData.username,
          isInRadius: false,
          hasLocation: false,
        };
      }

      // Calculate distance
      const distance = getDistance(
        {
          latitude: viewerLocation.latitude,
          longitude: viewerLocation.longitude,
        },
        {
          latitude: memberData.location.latitude,
          longitude: memberData.location.longitude,
        }
      );

      const isInRadius = distance <= memberData.radiusMeters;

      // Return exact location only if within radius
      if (isInRadius) {
        return {
          userId: memberId,
          username: memberData.username,
          location: memberData.location,
          isInRadius: true,
          distance,
        };
      }

      // Outside radius - don't return exact location
      return {
        userId: memberId,
        username: memberData.username,
        isInRadius: false,
        distance,
      };
    });

    const locations = await Promise.all(locationPromises);

    return { locations };
  } catch (error: any) {
    console.error('Error getting group locations:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

/**
 * Get a specific user's location with radius-based visibility
 */
export const getUserLocation = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { targetUserId } = data;
  const viewerId = context.auth.uid;

  if (!targetUserId) {
    throw new functions.https.HttpsError('invalid-argument', 'Target user ID is required');
  }

  try {
    // Get viewer's location
    const viewerDoc = await db.collection('users').doc(viewerId).get();
    const viewerData = viewerDoc.data() as UserData;

    if (!viewerData?.location) {
      throw new functions.https.HttpsError('failed-precondition', 'You must share your location first');
    }

    // Get target user
    const targetDoc = await db.collection('users').doc(targetUserId).get();

    if (!targetDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'User not found');
    }

    const targetData = targetDoc.data() as UserData;

    // Viewing own location
    if (viewerId === targetUserId) {
      return {
        userId: targetUserId,
        username: targetData.username,
        location: targetData.location,
        isInRadius: true,
        distance: 0,
      };
    }

    if (!targetData?.location) {
      throw new functions.https.HttpsError('not-found', 'User has not shared their location');
    }

    // Calculate distance
    const distance = getDistance(
      {
        latitude: viewerData.location.latitude,
        longitude: viewerData.location.longitude,
      },
      {
        latitude: targetData.location.latitude,
        longitude: targetData.location.longitude,
      }
    );

    const isInRadius = distance <= targetData.radiusMeters;

    if (isInRadius) {
      return {
        userId: targetUserId,
        username: targetData.username,
        location: targetData.location,
        isInRadius: true,
        distance,
      };
    }

    return {
      userId: targetUserId,
      username: targetData.username,
      isInRadius: false,
      distance,
    };
  } catch (error: any) {
    console.error('Error getting user location:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});
