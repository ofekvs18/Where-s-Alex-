import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { connectDatabase } from './config/database';
import authRoutes from './routes/authRoutes';
import groupRoutes from './routes/groupRoutes';
import locationRoutes from './routes/locationRoutes';
import { verifyToken } from './utils/jwtUtils';
import User from './models/User';
import Group from './models/Group';
import { calculateLocationVisibility } from './utils/locationUtils';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/location', locationRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Socket.IO connection handling
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }

    const decoded = verifyToken(token);
    (socket as any).userId = decoded.userId;
    next();
  } catch (error) {
    next(new Error('Authentication error'));
  }
});

const connectedUsers = new Map<string, string>();

io.on('connection', (socket) => {
  const userId = (socket as any).userId;
  connectedUsers.set(userId, socket.id);

  console.log(`User connected: ${userId}`);

  socket.on('join-group', async (groupId: string) => {
    try {
      const group = await Group.findById(groupId);
      if (!group) {
        socket.emit('error', { message: 'Group not found' });
        return;
      }

      const isMember = group.members.some(
        (member) => member.toString() === userId
      );

      if (!isMember) {
        socket.emit('error', { message: 'Not a member of this group' });
        return;
      }

      socket.join(`group-${groupId}`);
      console.log(`User ${userId} joined group ${groupId}`);
    } catch (error) {
      console.error('Join group error:', error);
      socket.emit('error', { message: 'Error joining group' });
    }
  });

  socket.on('leave-group', (groupId: string) => {
    socket.leave(`group-${groupId}`);
    console.log(`User ${userId} left group ${groupId}`);
  });

  socket.on('location-update', async (data: { latitude: number; longitude: number; groupId?: string }) => {
    try {
      const { latitude, longitude, groupId } = data;

      await User.findByIdAndUpdate(userId, {
        location: {
          latitude,
          longitude,
          timestamp: new Date(),
        },
      });

      if (groupId) {
        const group = await Group.findById(groupId).populate('members');
        if (!group) return;

        const currentUser = await User.findById(userId);
        if (!currentUser || !currentUser.location) return;

        const locationUpdates = await Promise.all(
          group.members.map(async (member: any) => {
            if (member._id.toString() === userId) {
              return null;
            }

            if (!member.location) {
              return null;
            }

            const locationResponse = calculateLocationVisibility({
              viewerLocation: member.location,
              targetLocation: currentUser.location!,
              targetUserId: currentUser._id.toString(),
              targetUsername: currentUser.username,
              radiusMeters: currentUser.radiusMeters,
            });

            return {
              recipientId: member._id.toString(),
              locationData: locationResponse,
            };
          })
        );

        locationUpdates.forEach((update) => {
          if (update) {
            const recipientSocketId = connectedUsers.get(update.recipientId);
            if (recipientSocketId) {
              io.to(recipientSocketId).emit('location-updated', update.locationData);
            }
          }
        });
      }
    } catch (error) {
      console.error('Location update error:', error);
      socket.emit('error', { message: 'Error updating location' });
    }
  });

  socket.on('disconnect', () => {
    connectedUsers.delete(userId);
    console.log(`User disconnected: ${userId}`);
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDatabase();

    httpServer.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export { app, io };
