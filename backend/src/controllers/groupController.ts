import { Response } from 'express';
import { AuthRequest } from '../types';
import Group from '../models/Group';
import User from '../models/User';

export const createGroup = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, description } = req.body;
    const userId = req.user!.userId;

    if (!name) {
      res.status(400).json({ error: 'Group name is required' });
      return;
    }

    const group = await Group.create({
      name,
      description,
      owner: userId,
      members: [userId],
    });

    const populatedGroup = await Group.findById(group._id)
      .populate('owner', 'username email')
      .populate('members', 'username email');

    res.status(201).json({
      message: 'Group created successfully',
      group: populatedGroup,
    });
  } catch (error) {
    console.error('Create group error:', error);
    res.status(500).json({ error: 'Server error creating group' });
  }
};

export const getMyGroups = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;

    const groups = await Group.find({
      members: userId,
    })
      .populate('owner', 'username email')
      .populate('members', 'username email')
      .sort({ createdAt: -1 });

    res.json({ groups });
  } catch (error) {
    console.error('Get groups error:', error);
    res.status(500).json({ error: 'Server error fetching groups' });
  }
};

export const getGroupById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { groupId } = req.params;
    const userId = req.user!.userId;

    const group = await Group.findById(groupId)
      .populate('owner', 'username email')
      .populate('members', 'username email');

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

    res.json({ group });
  } catch (error) {
    console.error('Get group error:', error);
    res.status(500).json({ error: 'Server error fetching group' });
  }
};

export const addMemberToGroup = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { groupId } = req.params;
    const { userId: memberUserId } = req.body;
    const currentUserId = req.user!.userId;

    if (!memberUserId) {
      res.status(400).json({ error: 'User ID is required' });
      return;
    }

    const group = await Group.findById(groupId);
    if (!group) {
      res.status(404).json({ error: 'Group not found' });
      return;
    }

    if (group.owner.toString() !== currentUserId) {
      res.status(403).json({ error: 'Only the group owner can add members' });
      return;
    }

    const userToAdd = await User.findById(memberUserId);
    if (!userToAdd) {
      res.status(404).json({ error: 'User to add not found' });
      return;
    }

    const isAlreadyMember = group.members.some(
      (member) => member.toString() === memberUserId
    );

    if (isAlreadyMember) {
      res.status(400).json({ error: 'User is already a member' });
      return;
    }

    group.members.push(userToAdd._id);
    await group.save();

    const populatedGroup = await Group.findById(group._id)
      .populate('owner', 'username email')
      .populate('members', 'username email');

    res.json({
      message: 'Member added successfully',
      group: populatedGroup,
    });
  } catch (error) {
    console.error('Add member error:', error);
    res.status(500).json({ error: 'Server error adding member' });
  }
};

export const removeMemberFromGroup = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { groupId, userId: memberUserId } = req.params;
    const currentUserId = req.user!.userId;

    const group = await Group.findById(groupId);
    if (!group) {
      res.status(404).json({ error: 'Group not found' });
      return;
    }

    const isOwner = group.owner.toString() === currentUserId;
    const isSelf = memberUserId === currentUserId;

    if (!isOwner && !isSelf) {
      res.status(403).json({ error: 'You can only remove yourself or members if you are the owner' });
      return;
    }

    group.members = group.members.filter(
      (member) => member.toString() !== memberUserId
    );

    await group.save();

    const populatedGroup = await Group.findById(group._id)
      .populate('owner', 'username email')
      .populate('members', 'username email');

    res.json({
      message: 'Member removed successfully',
      group: populatedGroup,
    });
  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({ error: 'Server error removing member' });
  }
};

export const deleteGroup = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { groupId } = req.params;
    const userId = req.user!.userId;

    const group = await Group.findById(groupId);
    if (!group) {
      res.status(404).json({ error: 'Group not found' });
      return;
    }

    if (group.owner.toString() !== userId) {
      res.status(403).json({ error: 'Only the group owner can delete the group' });
      return;
    }

    await Group.findByIdAndDelete(groupId);

    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    console.error('Delete group error:', error);
    res.status(500).json({ error: 'Server error deleting group' });
  }
};
