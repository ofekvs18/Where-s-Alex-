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
  timestamp: Date;
}

export interface Group {
  _id: string;
  name: string;
  description?: string;
  owner: User;
  members: User[];
  createdAt: Date;
  updatedAt: Date;
}

export interface LocationResponse {
  userId: string;
  username: string;
  location?: Location;
  isInRadius: boolean;
  distance?: number;
  hasLocation?: boolean;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface ApiError {
  error: string;
}
