import { io, Socket } from 'socket.io-client';
import { LocationResponse } from '../types';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

class SocketService {
  private socket: Socket | null = null;

  connect(token: string): void {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(SOCKET_URL, {
      auth: {
        token,
      },
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    this.socket.on('error', (error: any) => {
      console.error('Socket error:', error);
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinGroup(groupId: string): void {
    if (this.socket) {
      this.socket.emit('join-group', groupId);
    }
  }

  leaveGroup(groupId: string): void {
    if (this.socket) {
      this.socket.emit('leave-group', groupId);
    }
  }

  updateLocation(latitude: number, longitude: number, groupId?: string): void {
    if (this.socket) {
      this.socket.emit('location-update', { latitude, longitude, groupId });
    }
  }

  onLocationUpdate(callback: (location: LocationResponse) => void): void {
    if (this.socket) {
      this.socket.on('location-updated', callback);
    }
  }

  offLocationUpdate(): void {
    if (this.socket) {
      this.socket.off('location-updated');
    }
  }
}

export default new SocketService();
