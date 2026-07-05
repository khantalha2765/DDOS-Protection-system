import React from 'react';

const Alert = ({ notifications = [] }) => {
  return (
    <div className="alerts">
      {notifications.length > 0 ? (
        notifications.map((alert, index) => (
          <div key={index} className={`alert ${alert.severity || 'info'}`}>
            {alert.message}
          </div>
        ))
      ) : (
        <div className="alert info">
          No current threats detected
        </div>
      )}
    </div>
  );
};

export default Alert;