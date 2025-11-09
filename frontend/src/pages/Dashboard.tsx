import React, { useState, useEffect } from 'react';
import { doc, onSnapshot, collection, query, where } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { Group, LocationResponse } from '../types';
import { getMyGroups, createGroup as createGroupService } from '../services/groupService';
import { updateLocation, getGroupLocations } from '../services/locationService';
import { useGeolocation } from '../hooks/useGeolocation';
import { db } from '../config/firebase';
import MapView from '../components/MapView';
import GroupList from '../components/GroupList';
import CreateGroupModal from '../components/CreateGroupModal';
import RadiusControl from '../components/RadiusControl';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const { user, logout, loading: authLoading } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [locations, setLocations] = useState<LocationResponse[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const geolocation = useGeolocation(true);

  // Load groups on mount
  useEffect(() => {
    if (user) {
      loadGroups();
    }
  }, [user]);

  // Update location in Firestore when geolocation changes
  useEffect(() => {
    if (user && geolocation.latitude && geolocation.longitude) {
      updateLocation(user.id, geolocation.latitude, geolocation.longitude).catch((error) => {
        console.error('Failed to update location:', error);
      });
    }
  }, [user, geolocation.latitude, geolocation.longitude]);

  // Reload group locations when selected group changes or when geolocation updates
  useEffect(() => {
    if (selectedGroup && user) {
      loadGroupLocations(selectedGroup.id);
    }
  }, [selectedGroup, user, geolocation.latitude, geolocation.longitude]);

  // Set up real-time listeners for group member locations
  useEffect(() => {
    if (!selectedGroup || !user) return;

    const unsubscribers: (() => void)[] = [];

    // Listen to all member location updates
    selectedGroup.members.forEach((memberId) => {
      const userDocRef = doc(db, 'users', memberId);
      const unsubscribe = onSnapshot(userDocRef, () => {
        // Reload locations when any member's data changes
        loadGroupLocations(selectedGroup.id);
      });
      unsubscribers.push(unsubscribe);
    });

    return () => {
      unsubscribers.forEach((unsub) => unsub());
    };
  }, [selectedGroup, user]);

  const loadGroups = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const groupsList = await getMyGroups(user.id);
      setGroups(groupsList);
    } catch (error) {
      console.error('Failed to load groups:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadGroupLocations = async (groupId: string) => {
    try {
      const locationsList = await getGroupLocations(groupId);
      setLocations(locationsList);
    } catch (error) {
      console.error('Failed to load locations:', error);
    }
  };

  const handleGroupSelect = async (group: Group) => {
    setSelectedGroup(group);
    await loadGroupLocations(group.id);
  };

  const handleGroupCreate = async (name: string, description: string) => {
    if (!user) return;

    try {
      await createGroupService(name, description, user.id);
      await loadGroups();
      setShowCreateModal(false);
    } catch (error) {
      console.error('Failed to create group:', error);
      throw error;
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (authLoading || loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>Where's Alex?</h2>
          <div className="user-info">
            <p>{user?.username}</p>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>

        <RadiusControl />

        <div className="groups-section">
          <div className="groups-header">
            <h3>Groups</h3>
            <button onClick={() => setShowCreateModal(true)}>+ New</button>
          </div>
          <GroupList
            groups={groups}
            selectedGroup={selectedGroup}
            onSelectGroup={handleGroupSelect}
          />
        </div>

        {geolocation.error && (
          <div className="location-error">
            Location Error: {geolocation.error}
          </div>
        )}
      </div>

      <div className="map-container">
        <MapView
          currentLocation={
            geolocation.latitude && geolocation.longitude
              ? { latitude: geolocation.latitude, longitude: geolocation.longitude, timestamp: Date.now() }
              : undefined
          }
          locations={locations}
          selectedGroup={selectedGroup}
        />
      </div>

      {showCreateModal && (
        <CreateGroupModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleGroupCreate}
        />
      )}
    </div>
  );
};

export default Dashboard;
