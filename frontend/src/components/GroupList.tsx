import React from 'react';
import { Group } from '../types';
import './GroupList.css';

interface GroupListProps {
  groups: Group[];
  selectedGroup: Group | null;
  onSelectGroup: (group: Group) => void;
}

const GroupList: React.FC<GroupListProps> = ({
  groups,
  selectedGroup,
  onSelectGroup,
}) => {
  if (groups.length === 0) {
    return (
      <div className="no-groups">
        <p>No groups yet. Create one to get started!</p>
      </div>
    );
  }

  return (
    <div className="group-list">
      {groups.map((group) => (
        <div
          key={group._id}
          className={`group-item ${selectedGroup?._id === group._id ? 'selected' : ''}`}
          onClick={() => onSelectGroup(group)}
        >
          <div className="group-info">
            <h4>{group.name}</h4>
            {group.description && <p>{group.description}</p>}
            <span className="member-count">
              {group.members.length} {group.members.length === 1 ? 'member' : 'members'}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default GroupList;
