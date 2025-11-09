export interface User {
  id: string;
  username: string;
  email: string;
  radiusMeters: number;
  location?: Location;
}

export interface Location {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  owner: string;
  members: string[];
  createdAt: number;
  updatedAt: number;
}

export interface LocationResponse {
  userId: string;
  username: string;
  location?: Location;
  isInRadius: boolean;
  distance?: number;
  hasLocation?: boolean;
}
