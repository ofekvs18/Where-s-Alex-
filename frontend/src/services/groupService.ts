import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Group } from '../types';

export const createGroup = async (
  name: string,
  description: string,
  ownerId: string
): Promise<string> => {
  try {
    const groupRef = doc(collection(db, 'groups'));

    await setDoc(groupRef, {
      name,
      description,
      owner: ownerId,
      members: [ownerId],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return groupRef.id;
  } catch (error) {
    console.error('Error creating group:', error);
    throw error;
  }
};

export const getMyGroups = async (userId: string): Promise<Group[]> => {
  try {
    const q = query(collection(db, 'groups'), where('members', 'array-contains', userId));
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        description: data.description,
        owner: data.owner,
        members: data.members,
        createdAt: data.createdAt?.toMillis() || Date.now(),
        updatedAt: data.updatedAt?.toMillis() || Date.now(),
      };
    });
  } catch (error) {
    console.error('Error getting groups:', error);
    throw error;
  }
};

export const getGroupById = async (groupId: string): Promise<Group | null> => {
  try {
    const groupDoc = await getDoc(doc(db, 'groups', groupId));

    if (!groupDoc.exists()) {
      return null;
    }

    const data = groupDoc.data();
    return {
      id: groupDoc.id,
      name: data.name,
      description: data.description,
      owner: data.owner,
      members: data.members,
      createdAt: data.createdAt?.toMillis() || Date.now(),
      updatedAt: data.updatedAt?.toMillis() || Date.now(),
    };
  } catch (error) {
    console.error('Error getting group:', error);
    throw error;
  }
};

export const addMemberToGroup = async (
  groupId: string,
  userId: string
): Promise<void> => {
  try {
    const groupRef = doc(db, 'groups', groupId);

    await updateDoc(groupRef, {
      members: arrayUnion(userId),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error adding member:', error);
    throw error;
  }
};

export const removeMemberFromGroup = async (
  groupId: string,
  userId: string
): Promise<void> => {
  try {
    const groupRef = doc(db, 'groups', groupId);

    await updateDoc(groupRef, {
      members: arrayRemove(userId),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error removing member:', error);
    throw error;
  }
};

export const deleteGroup = async (groupId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'groups', groupId));
  } catch (error) {
    console.error('Error deleting group:', error);
    throw error;
  }
};
