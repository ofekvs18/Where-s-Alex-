import React from 'react';
import { GoogleMap, LoadScript, Marker, Circle } from '@react-google-maps/api';
import { Location, LocationResponse, Group } from '../types';
import './MapView.css';

interface MapViewProps {
  currentLocation?: Location;
  locations: LocationResponse[];
  selectedGroup: Group | null;
}

const containerStyle = {
  width: '100%',
  height: '100%',
};

const defaultCenter = {
  lat: 40.7128,
  lng: -74.0060,
};

const MapView: React.FC<MapViewProps> = ({
  currentLocation,
  locations,
  selectedGroup,
}) => {
  const apiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY || '';

  const center = currentLocation
    ? { lat: currentLocation.latitude, lng: currentLocation.longitude }
    : defaultCenter;

  return (
    <div className="map-view">
      <LoadScript googleMapsApiKey={apiKey}>
        <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={13}>
          {currentLocation && (
            <>
              <Marker
                position={{
                  lat: currentLocation.latitude,
                  lng: currentLocation.longitude,
                }}
                label={{
                  text: 'You',
                  color: 'white',
                  fontSize: '12px',
                  fontWeight: 'bold',
                }}
                icon={{
                  path: window.google.maps.SymbolPath.CIRCLE,
                  scale: 10,
                  fillColor: '#4285F4',
                  fillOpacity: 1,
                  strokeColor: '#ffffff',
                  strokeWeight: 2,
                }}
              />
            </>
          )}

          {locations.map((loc) => {
            if (loc.location && loc.isInRadius) {
              return (
                <Marker
                  key={loc.userId}
                  position={{
                    lat: loc.location.latitude,
                    lng: loc.location.longitude,
                  }}
                  label={{
                    text: loc.username,
                    color: 'white',
                    fontSize: '11px',
                    fontWeight: 'bold',
                  }}
                  icon={{
                    path: window.google.maps.SymbolPath.CIRCLE,
                    scale: 8,
                    fillColor: '#34A853',
                    fillOpacity: 1,
                    strokeColor: '#ffffff',
                    strokeWeight: 2,
                  }}
                />
              );
            }
            return null;
          })}
        </GoogleMap>
      </LoadScript>

      <div className="map-info">
        {!selectedGroup ? (
          <p>Select a group to see member locations</p>
        ) : (
          <>
            <h3>{selectedGroup.name}</h3>
            <div className="location-list">
              {locations.map((loc) => (
                <div key={loc.userId} className="location-item">
                  <span className="username">{loc.username}</span>
                  {loc.isInRadius ? (
                    <span className="status in-radius">
                      In radius ({Math.round(loc.distance || 0)}m away)
                    </span>
                  ) : loc.hasLocation === false ? (
                    <span className="status no-location">No location shared</span>
                  ) : (
                    <span className="status out-radius">
                      Outside radius ({Math.round(loc.distance || 0)}m away)
                    </span>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MapView;
