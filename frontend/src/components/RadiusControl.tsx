import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateRadius } from '../services/locationService';
import './RadiusControl.css';

const RadiusControl: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [radius, setRadius] = useState(user?.radiusMeters || 1000);
  const [updating, setUpdating] = useState(false);

  const handleRadiusChange = async (newRadius: number) => {
    if (!user) return;

    setRadius(newRadius);
    setUpdating(true);

    try {
      await updateRadius(user.id, newRadius);
      updateUser({ ...user, radiusMeters: newRadius });
    } catch (error) {
      console.error('Failed to update radius:', error);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="radius-control">
      <h3>Visibility Radius</h3>
      <p className="radius-description">
        Others can see your exact location only when they are within this radius
      </p>
      <div className="radius-slider">
        <input
          type="range"
          min="100"
          max="10000"
          step="100"
          value={radius}
          onChange={(e) => handleRadiusChange(parseInt(e.target.value))}
          disabled={updating}
        />
        <div className="radius-value">
          {radius >= 1000 ? `${(radius / 1000).toFixed(1)} km` : `${radius} m`}
        </div>
      </div>
    </div>
  );
};

export default RadiusControl;
