import { Response } from 'express';
import { AuthRequest } from '../types';
import User from '../models/User';
import Group from '../models/Group';
import { calculateLocationVisibility, isValidLocation } from '../utils/locationUtils';

export const updateLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { latitude, longitude } = req.body;
    const userId = req.user!.userId;

    if (!latitude || !longitude) {
      res.status(400).json({ error: 'Latitude and longitude are required' });
      return;
    }

    if (!isValidLocation(latitude, longitude)) {
      res.status(400).json({ error: 'Invalid location coordinates' });
      return;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      {
        location: {
          latitude,
          longitude,
          timestamp: new Date(),
        },
      },
      { new: true }
    ).select('-password');

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      message: 'Location updated successfully',
      location: user.location,
    });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ error: 'Server error updating location' });
  }
};

export const updateRadius = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { radiusMeters } = req.body;
    const userId = req.user!.userId;

    if (!radiusMeters || radiusMeters < 100 || radiusMeters > 10000) {
      res.status(400).json({ error: 'Radius must be between 100 and 10000 meters' });
      return;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { radiusMeters },
      { new: true }
    ).select('-password');

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      message: 'Radius updated successfully',
      radiusMeters: user.radiusMeters,
    });
  } catch (error) {
    console.error('Update radius error:', error);
    res.status(500).json({ error: 'Server error updating radius' });
  }
};

export const getGroupLocations = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { groupId } = req.params;
    const userId = req.user!.userId;

    const group = await Group.findById(groupId).populate('members');
    if (!group) {
      res.status(404).json({ error: 'Group not found' });
      return;
    }

    const isMember = group.members.some(
      (member: any) => member._id.toString() === userId
    );

    if (!isMember) {
      res.status(403).json({ error: 'You are not a member of this group' });
      return;
    }

    const currentUser = await User.findById(userId);
    if (!currentUser || !currentUser.location) {
      res.status(400).json({ error: 'You must share your location first' });
      return;
    }

    const viewerLocation = currentUser.location;

    const locations = await Promise.all(
      group.members.map(async (member: any) => {
        if (member._id.toString() === userId) {
          return {
            userId: member._id.toString(),
            username: member.username,
            location: currentUser.location,
            isInRadius: true,
            distance: 0,
          };
        }

        if (!member.location) {
          return {
            userId: member._id.toString(),
            username: member.username,
            isInRadius: false,
            hasLocation: false,
          };
        }

        return calculateLocationVisibility({
          viewerLocation,
          targetLocation: member.location,
          targetUserId: member._id.toString(),
          targetUsername: member.username,
          radiusMeters: member.radiusMeters,
        });
      })
    );

    res.json({ locations });
  } catch (error) {
    console.error('Get group locations error:', error);
    res.status(500).json({ error: 'Server error fetching locations' });
  }
};

export const getUserLocation = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { userId: targetUserId } = req.params;
    const viewerUserId = req.user!.userId;

    const viewerUser = await User.findById(viewerUserId);
    if (!viewerUser || !viewerUser.location) {
      res.status(400).json({ error: 'You must share your location first' });
      return;
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    if (!targetUser.location) {
      res.status(404).json({ error: 'User has not shared their location' });
      return;
    }

    if (viewerUserId === targetUserId) {
      res.json({
        userId: targetUser._id,
        username: targetUser.username,
        location: targetUser.location,
        isInRadius: true,
        distance: 0,
      });
      return;
    }

    const locationResponse = calculateLocationVisibility({
      viewerLocation: viewerUser.location,
      targetLocation: targetUser.location,
      targetUserId: targetUser._id.toString(),
      targetUsername: targetUser.username,
      radiusMeters: targetUser.radiusMeters,
    });

    res.json(locationResponse);
  } catch (error) {
    console.error('Get user location error:', error);
    res.status(500).json({ error: 'Server error fetching location' });
  }
};
