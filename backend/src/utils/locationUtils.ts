import { getDistance } from 'geolib';
import { Location, LocationResponse } from '../types';

export interface LocationCalculationInput {
  viewerLocation: Location;
  targetLocation: Location;
  targetUserId: string;
  targetUsername: string;
  radiusMeters: number;
}

/**
 * Calculate if viewer is within the target user's radius
 * If within radius, return exact location
 * If outside radius, return only that they are outside
 */
export const calculateLocationVisibility = (
  input: LocationCalculationInput
): LocationResponse => {
  const { viewerLocation, targetLocation, targetUserId, targetUsername, radiusMeters } = input;

  const distance = getDistance(
    {
      latitude: viewerLocation.latitude,
      longitude: viewerLocation.longitude,
    },
    {
      latitude: targetLocation.latitude,
      longitude: targetLocation.longitude,
    }
  );

  const isInRadius = distance <= radiusMeters;

  if (isInRadius) {
    return {
      userId: targetUserId,
      username: targetUsername,
      location: targetLocation,
      isInRadius: true,
      distance,
    };
  }

  return {
    userId: targetUserId,
    username: targetUsername,
    isInRadius: false,
    distance,
  };
};

/**
 * Validate location coordinates
 */
export const isValidLocation = (latitude: number, longitude: number): boolean => {
  return (
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
};
