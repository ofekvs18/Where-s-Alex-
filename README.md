# Where's Alex? - Location Sharing App

A real-time location sharing web application with radius-based visibility. Users can share their location with specific groups, and their exact location is only visible to others when they are within a configurable radius. When outside the radius, others can only see that you're outside the radius (not your exact location).

## Features

- **User Authentication**: Secure registration and login system with JWT
- **Group Management**: Create groups and manage members
- **Radius-Based Location Sharing**:
  - Set a custom visibility radius (100m - 10km)
  - Inside radius: Exact location is shared
  - Outside radius: Only shows "outside of radius" status
- **Real-Time Updates**: WebSocket integration for live location updates
- **Google Maps Integration**: Visual display of locations on an interactive map
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

### Backend
- **Node.js** with **Express**
- **TypeScript** for type safety
- **MongoDB** with **Mongoose** for database
- **Socket.IO** for real-time communication
- **JWT** for authentication
- **bcryptjs** for password hashing
- **geolib** for distance calculations

### Frontend
- **React** with **TypeScript**
- **React Router** for navigation
- **Google Maps API** for map visualization
- **Socket.IO Client** for real-time updates
- **Axios** for API calls
- **Context API** for state management

## Prerequisites

Before running this application, make sure you have:

- Node.js (v16 or higher)
- MongoDB installed and running
- Google Maps API key ([Get one here](https://developers.google.com/maps/documentation/javascript/get-api-key))

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd Where-s-Alex-
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/wheres-alex
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create a `.env` file in the `frontend` directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
REACT_APP_GOOGLE_MAPS_API_KEY=your-google-maps-api-key-here
```

**Important**: Replace `your-google-maps-api-key-here` with your actual Google Maps API key.

## Running the Application

### Start MongoDB

Make sure MongoDB is running:

```bash
# On macOS with Homebrew
brew services start mongodb-community

# On Linux
sudo systemctl start mongod

# Or run directly
mongod
```

### Start the Backend

```bash
cd backend
npm run dev
```

The backend server will start on `http://localhost:5000`

### Start the Frontend

In a new terminal:

```bash
cd frontend
npm start
```

The frontend will start on `http://localhost:3000`

## Usage

### 1. Register an Account

- Navigate to `http://localhost:3000`
- Click on "Register"
- Enter your username, email, and password
- You'll be automatically logged in and redirected to the dashboard

### 2. Enable Location Sharing

- Allow location access when prompted by your browser
- Your location will be automatically shared and updated

### 3. Adjust Your Visibility Radius

- Use the radius slider in the sidebar
- Set between 100 meters to 10 kilometers
- Others can only see your exact location when they're within this radius

### 4. Create a Group

- Click the "+ New" button in the Groups section
- Enter a group name and optional description
- You'll be added as the owner and first member

### 5. Add Members to Groups

- Group owners can add members by their user ID
- Members will be able to see each other's locations (based on radius)

### 6. View Locations

- Select a group from the sidebar
- See group members on the map
- Green markers: Members within your radius (exact location)
- Status panel shows distance and visibility status

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)

### Groups
- `POST /api/groups` - Create a group
- `GET /api/groups` - Get user's groups
- `GET /api/groups/:groupId` - Get specific group
- `POST /api/groups/:groupId/members` - Add member to group
- `DELETE /api/groups/:groupId/members/:userId` - Remove member
- `DELETE /api/groups/:groupId` - Delete group

### Location
- `POST /api/location/update` - Update user location
- `POST /api/location/radius` - Update visibility radius
- `GET /api/location/group/:groupId` - Get group member locations
- `GET /api/location/user/:userId` - Get specific user location

## WebSocket Events

### Client → Server
- `join-group` - Join a group room for real-time updates
- `leave-group` - Leave a group room
- `location-update` - Update location in real-time

### Server → Client
- `location-updated` - Receive real-time location updates
- `error` - Receive error messages

## Project Structure

```
Where-s-Alex-/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts
│   │   ├── controllers/
│   │   │   ├── authController.ts
│   │   │   ├── groupController.ts
│   │   │   └── locationController.ts
│   │   ├── middleware/
│   │   │   └── auth.ts
│   │   ├── models/
│   │   │   ├── User.ts
│   │   │   └── Group.ts
│   │   ├── routes/
│   │   │   ├── authRoutes.ts
│   │   │   ├── groupRoutes.ts
│   │   │   └── locationRoutes.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── utils/
│   │   │   ├── jwtUtils.ts
│   │   │   └── locationUtils.ts
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── CreateGroupModal.tsx
│   │   │   ├── GroupList.tsx
│   │   │   ├── MapView.tsx
│   │   │   └── RadiusControl.tsx
│   │   ├── context/
│   │   │   └── AuthContext.tsx
│   │   ├── hooks/
│   │   │   └── useGeolocation.ts
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Login.tsx
│   │   │   └── Register.tsx
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   └── socket.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

## Security Features

- Passwords are hashed using bcryptjs
- JWT tokens for secure authentication
- Protected API routes with authentication middleware
- Input validation on both client and server
- CORS configuration for secure cross-origin requests

## Privacy

- User locations are only shared with group members
- Exact location is only visible within the configured radius
- Users have full control over their visibility radius
- No location tracking when user is logged out

## Development

### Build for Production

Backend:
```bash
cd backend
npm run build
npm start
```

Frontend:
```bash
cd frontend
npm run build
```

### Environment Variables

Make sure to set proper environment variables for production:
- Use a strong JWT secret
- Configure production MongoDB URI
- Set appropriate CORS origins
- Use HTTPS in production

## Troubleshooting

### Location not updating
- Ensure browser has location permission
- Check if HTTPS is enabled (required for geolocation in some browsers)
- Verify MongoDB is running

### Can't see other users
- Ensure you're in the same group
- Check if other users have shared their location
- Verify you're within their visibility radius

### Socket connection issues
- Check if backend server is running
- Verify Socket.IO port is not blocked
- Check browser console for errors

## Future Enhancements

- Push notifications for location updates
- Location history and trails
- Custom map markers and themes
- Geofencing alerts
- Mobile app (React Native)
- Share location for limited time
- Emergency broadcast to all groups

## License

MIT

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.
