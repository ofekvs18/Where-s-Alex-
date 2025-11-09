import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Group, LocationResponse } from '../types';
import { groupAPI, locationAPI } from '../services/api';
import socketService from '../services/socket';
import { useGeolocation } from '../hooks/useGeolocation';
import MapView from '../components/MapView';
import GroupList from '../components/GroupList';
import CreateGroupModal from '../components/CreateGroupModal';
import RadiusControl from '../components/RadiusControl';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const { user, token, logout } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [locations, setLocations] = useState<LocationResponse[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const geolocation = useGeolocation(true);

  useEffect(() => {
    if (token) {
      socketService.connect(token);
    }

    return () => {
      socketService.disconnect();
    };
  }, [token]);

  useEffect(() => {
    loadGroups();
  }, []);

  useEffect(() => {
    if (geolocation.latitude && geolocation.longitude) {
      locationAPI.updateLocation(geolocation.latitude, geolocation.longitude);

      if (selectedGroup) {
        socketService.updateLocation(
          geolocation.latitude,
          geolocation.longitude,
          selectedGroup._id
        );
      }
    }
  }, [geolocation.latitude, geolocation.longitude, selectedGroup]);

  useEffect(() => {
    socketService.onLocationUpdate((location) => {
      setLocations((prev) => {
        const index = prev.findIndex((l) => l.userId === location.userId);
        if (index >= 0) {
          const updated = [...prev];
          updated[index] = location;
          return updated;
        }
        return [...prev, location];
      });
    });

    return () => {
      socketService.offLocationUpdate();
    };
  }, []);

  const loadGroups = async () => {
    try {
      setLoading(true);
      const response = await groupAPI.getMyGroups();
      setGroups(response.data.groups);
    } catch (error) {
      console.error('Failed to load groups:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGroupSelect = async (group: Group) => {
    setSelectedGroup(group);
    socketService.joinGroup(group._id);

    try {
      const response = await locationAPI.getGroupLocations(group._id);
      setLocations(response.data.locations);
    } catch (error) {
      console.error('Failed to load locations:', error);
    }
  };

  const handleGroupCreate = async (name: string, description: string) => {
    try {
      await groupAPI.createGroup(name, description);
      await loadGroups();
      setShowCreateModal(false);
    } catch (error) {
      console.error('Failed to create group:', error);
      throw error;
    }
  };

  const handleLogout = () => {
    socketService.disconnect();
    logout();
  };

  if (loading) {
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
              ? { latitude: geolocation.latitude, longitude: geolocation.longitude, timestamp: new Date() }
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
