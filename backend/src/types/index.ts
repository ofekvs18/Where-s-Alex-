import { Request } from 'express';

export interface Location {
  latitude: number;
  longitude: number;
  timestamp: Date;
}

export interface UserLocation extends Location {
  userId: string;
  accuracy?: number;
}

export interface RadiusConfig {
  meters: number;
  showExactLocation: boolean;
}

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}

export interface JWTPayload {
  userId: string;
  email: string;
}

export interface LocationResponse {
  userId: string;
  username: string;
  location?: Location;
  isInRadius: boolean;
  distance?: number;
}
