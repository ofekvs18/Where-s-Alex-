# Where's Alex? - Firebase Location Sharing App

A real-time location sharing web application built with **React** and **Firebase**. Features radius-based visibility where users can share their location with specific groups, and their exact location is only visible to others when they are within a configurable radius.

## Features

- **Firebase Authentication**: Secure email/password authentication
- **Group Management**: Create groups and manage members
- **Radius-Based Privacy**:
  - Set a custom visibility radius (100m - 10km)
  - Inside radius: Exact location is shared
  - Outside radius: Only shows "outside of radius" status
- **Real-Time Updates**: Firestore real-time listeners for live location updates
- **Google Maps Integration**: Visual display of locations on an interactive map
- **Serverless**: No backend server to manage - all powered by Firebase
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **Frontend**: React with TypeScript
- **Backend**: Firebase (Firestore, Authentication, Cloud Functions)
- **Real-time**: Firestore real-time listeners
- **Maps**: Google Maps API
- **Security**: Cloud Functions for radius-based location filtering

## Prerequisites

Before running this application, make sure you have:

- Node.js (v16 or higher)
- A Firebase account (free tier is sufficient)
- Google Maps API key ([Get one here](https://developers.google.com/maps/documentation/javascript/get-api-key))
- Firebase CLI: `npm install -g firebase-tools`

## Firebase Setup

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" and follow the setup wizard
3. Give your project a name (e.g., "wheres-alex")
4. Google Analytics is optional

### 2. Enable Firebase Services

**Authentication:**
1. In Firebase Console, go to "Authentication" > "Sign-in method"
2. Enable "Email/Password" provider

**Firestore Database:**
1. Go to "Firestore Database"
2. Click "Create database"
3. Start in **production mode**
4. Choose a location close to your users

**Cloud Functions:**
- Will be set up automatically when you deploy

### 3. Register a Web App

1. In Project Overview, click the web icon (</>)
2. Register your app with a nickname
3. Copy the Firebase configuration object - you'll need this later

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd Where-s-Alex-
```

### 2. Install Firebase CLI and Login

```bash
npm install -g firebase-tools
firebase login
```

### 3. Initialize Firebase in Your Project

```bash
firebase init
```

Select:
- **Firestore**: Deploy rules and create indexes files
- **Functions**: Configure a Cloud Functions directory and deploy
- **Choose "Use an existing project"** and select your Firebase project

When prompted:
- Firestore rules file: `firestore.rules` (already exists)
- Firestore indexes file: `firestore.indexes.json` (already exists)
- Functions language: **TypeScript**
- Use ESLint: Yes
- Install dependencies: Yes

### 4. Install Dependencies

**Cloud Functions:**
```bash
cd functions
npm install
cd ..
```

**Frontend:**
```bash
cd frontend
npm install
cd ..
```

### 5. Configure Environment Variables

**Frontend (.env file):**

Create `frontend/.env` by copying from the example:

```bash
cp frontend/.env.example frontend/.env
```

Edit `frontend/.env` with your Firebase config values (from step 2.3):

```env
REACT_APP_FIREBASE_API_KEY=your-api-key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
REACT_APP_FIREBASE_APP_ID=your-app-id
REACT_APP_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

## Deployment

### 1. Deploy Firestore Rules and Cloud Functions

```bash
firebase deploy
```

This will deploy:
- Firestore security rules
- Cloud Functions for radius calculations

### 2. Run the Frontend Locally

```bash
cd frontend
npm start
```

The app will open at `http://localhost:3000`

### Optional: Deploy Frontend to Firebase Hosting

```bash
# Build the frontend
cd frontend
npm run build

# Initialize Firebase Hosting (one time)
cd ..
firebase init hosting

# Select:
# - Public directory: frontend/build
# - Single-page app: Yes
# - Auto builds with GitHub: No

# Deploy
firebase deploy --only hosting
```

## Usage

### 1. Register an Account

- Navigate to your app URL
- Click "Register"
- Enter username, email, and password
- You'll be automatically logged in

### 2. Enable Location Sharing

- Allow location access when prompted by your browser
- Your location will be automatically shared and updated in real-time

### 3. Adjust Your Visibility Radius

- Use the radius slider in the sidebar
- Set between 100 meters to 10 kilometers
- Others can only see your exact location when they're within this radius

### 4. Create a Group

- Click the "+ New" button in the Groups section
- Enter a group name and optional description
- You'll be added as the owner and first member

### 5. Add Members to Groups

Currently, members can self-join by using group IDs. To add a member management UI:
- Share your group ID with friends
- They can join through the app

### 6. View Locations

- Select a group from the sidebar
- See group members on the map
- Green markers: Members within your radius (exact location)
- Status panel shows distance and visibility status

## How the Radius Privacy Works

The radius-based privacy is implemented securely using Firebase Cloud Functions:

1. **Your location is stored in Firestore** with your user document
2. **When someone views a group**, a Cloud Function is called
3. **The Cloud Function**:
   - Calculates the distance between the viewer and each member
   - Checks if the distance is within the member's visibility radius
   - Returns exact location ONLY if within radius
   - Returns "outside radius" status otherwise
4. **Frontend never receives** exact locations of people outside your radius

This means **even if someone inspects the network traffic, they cannot see exact locations of users outside their radius**.

## Project Structure

```
Where-s-Alex-/
├── functions/                    # Firebase Cloud Functions
│   ├── src/
│   │   └── index.ts             # Radius calculation functions
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                     # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/          # React components
│   │   ├── config/
│   │   │   └── firebase.ts      # Firebase initialization
│   │   ├── context/
│   │   │   └── AuthContext.tsx  # Auth state management
│   │   ├── hooks/
│   │   │   └── useGeolocation.ts
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Login.tsx
│   │   │   └── Register.tsx
│   │   ├── services/            # Firebase service wrappers
│   │   │   ├── authService.ts
│   │   │   ├── groupService.ts
│   │   │   └── locationService.ts
│   │   └── types/
│   ├── package.json
│   └── tsconfig.json
│
├── firebase.json                # Firebase config
├── firestore.rules             # Security rules
└── firestore.indexes.json      # Database indexes
```

## Firebase Costs

This app uses Firebase's **free tier** which includes:

- **Authentication**: Unlimited
- **Firestore**: 50K reads, 20K writes, 20K deletes per day
- **Cloud Functions**: 2 million invocations/month
- **Hosting** (if used): 10GB storage, 360MB/day transfer

**For a small group of friends**: You'll likely stay within the free tier ✅

**Estimated costs if you exceed**:
- Firestore: ~$0.06 per 100K reads
- Cloud Functions: ~$0.40 per million invocations
- Very affordable for most use cases!

## Security

- **Authentication**: Firebase Auth handles secure user authentication
- **Firestore Rules**: Database access is restricted to authenticated users
- **Cloud Functions**: Radius calculations happen server-side (can't be bypassed)
- **Location Privacy**: Exact locations never exposed outside configured radius
- **HTTPS**: All Firebase communication is encrypted

## Firestore Security Rules

The app includes security rules (`firestore.rules`) that:
- Users can only read/write their own user document
- Group data is only readable by members
- Only group owners can modify groups
- All operations require authentication

## Real-Time Updates

The app uses Firestore real-time listeners to provide instant updates:
- When a group member moves, their location updates in real-time
- When someone joins/leaves a group, the member list updates automatically
- No polling or manual refreshing needed!

## Development

### Run Locally with Firebase Emulators

```bash
# Install emulators
firebase init emulators

# Start emulators
firebase emulators:start

# In another terminal, start frontend
cd frontend
npm start
```

### Build for Production

```bash
cd frontend
npm run build
```

## Troubleshooting

### Location not updating
- Ensure browser has location permission
- Check browser console for errors
- HTTPS is required for geolocation (Firebase Hosting provides this)

### Can't see other users
- Ensure you're in the same group
- Check if other users have shared their location
- Verify you're within their visibility radius
- Check Firebase Console > Firestore to see if data is being written

### Cloud Functions not working
- Run `firebase deploy --only functions` to redeploy
- Check Functions logs: `firebase functions:log`
- Ensure billing is enabled (required for Cloud Functions, but free tier is generous)

### Authentication errors
- Verify Firebase config in `frontend/.env`
- Check Firebase Console > Authentication is enabled
- Clear browser cache and try again

## Future Enhancements

- Push notifications for location updates
- Location history and trails
- Custom map markers and themes
- Geofencing alerts
- Mobile app (React Native)
- Time-limited location sharing
- Emergency broadcast to all groups
- Member invite system with email/SMS

## Why Firebase?

Compared to a traditional MongoDB + Express setup:

✅ **Simpler**: No server to run or manage
✅ **Scalable**: Automatically scales with your users
✅ **Real-time**: Built-in real-time updates
✅ **Secure**: Battle-tested security rules
✅ **Cost-effective**: Free tier is very generous
✅ **Fast**: Global CDN for low latency
✅ **Reliable**: 99.95% uptime SLA

## License

MIT

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

---

**Built with ❤️ using React, TypeScript, and Firebase**
