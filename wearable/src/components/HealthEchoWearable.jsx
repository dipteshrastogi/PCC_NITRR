import React, { useEffect } from 'react';
import { Wifi, Battery, Pause, X } from 'lucide-react';
import { useNotificationStore } from '../stores/useWearStore';
import { useAuthStore } from '../stores/useAuthStore';

const HealthEchoWearable = () => {

  const {notifications, sendWearableAction, subscribeToNotifications, unsubscribeFromNotifications} = useNotificationStore();
  const {authUser} = useAuthStore();

  useEffect(() => {
    subscribeToNotifications();
    console.log(notifications);
    return () => unsubscribeFromNotifications();
  }) 
  
  // Provide default notification data if not passed as props
  const defaultNotification = {
    patient_id: "68d125a18d76497b4f95f577",
    param: "heart_rate",
    old_value: 75,
    new_value: 120,
    severity: "critical",
    timestamp: new Date().toISOString()
  };

  // FIXED: Use the first notification from the array, or default if empty
  const notificationData = (notifications && notifications.length > 0) ? notifications[0] : defaultNotification;
  
  // Destructure the notification data
  const { patient_id, param, old_value, new_value, severity, timestamp } = notificationData;

  // Function to get severity color
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-yellow-500';
    }
  };

  // Function to format parameter name
  const formatParamName = (param) => {
    const paramNames = {
      'heart_rate': 'Heart Rate',
      'blood_pressure': 'Blood Pressure', 
      'oxygen_saturation': 'Oxygen Saturation',
      'body_temperature': 'Body Temperature',
      'respiratory_rate': 'Respiratory Rate'
    };
    return paramNames[param] || param.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  // Function to get alert title based on severity and param
  const getAlertTitle = (severity, param) => {
    // FIXED: Add safety check for undefined severity
    if (!severity) return 'Alert';
    
    const severityText = severity.charAt(0).toUpperCase() + severity.slice(1);
    if (severity === 'critical') {
      return `Cardiac Emergency`;
    }
    return `${severityText} Alert`;
  };

  // Function to generate alert message
  const getAlertMessage = (param, old_value, new_value) => {
    const paramDisplay = formatParamName(param);
    if (old_value && new_value) {
      return `${paramDisplay} changed from ${old_value} to ${new_value}`;
    } else if (new_value) {
      return `${paramDisplay}: ${new_value}`;
    } else {
      return `Patient showing irregular ${param.replace('_', ' ')} patterns`;
    }
  };

  const handleAcknowledge = async () => {
    console.log('Notification acknowledged for patient:', patient_id);
    console.log(authUser._id);
    
    const actionData = {
      patientId : patient_id,
      param,
      old_value,
      new_value,
      severity,
      timestamp,
      nurseId: authUser._id,
      action: 'ack'
    };
    
    await sendWearableAction(actionData);
  };

  const handleSnooze = async () => {
    console.log('Notification snoozed for patient:', patient_id);
    
    const actionData = {
      patientId: patient_id,
      param,
      old_value,
      new_value,
      severity,
      timestamp,
      nurseId: authUser._id,
      action: 'snooze'
    };
    
    await sendWearableAction(actionData);
  };

  const handleIgnore = async () => {
    console.log('Notification ignored for patient:', patient_id);
    
    const actionData = {
      patientId: patient_id,
      param,
      old_value,
      new_value,
      severity,
      timestamp,
      nurseId: authUser._id,
      action: 'ignore'
    };
    
    await sendWearableAction(actionData);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      {/* Header Text */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">HealthEcho Wearable</h1>
        <p className="text-gray-600">Simulated wearable device interface</p>
      </div>
      
      <div className="bg-black rounded-3xl p-6 w-96 text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Wifi className="w-4 h-4" />
            <span className="text-sm font-medium">HealthEcho</span>
          </div>
          <div className="flex items-center gap-1">
            <Battery className="w-4 h-4" />
            <span className="text-sm">87%</span>
          </div>
        </div>

        {/* Alert Card */}
        <div className={`${getSeverityColor(severity)} rounded-2xl p-4 mb-4`}>
          <h2 className="text-xl font-bold mb-2">
            {getAlertTitle(severity, param)}
          </h2>
          <p className="text-sm opacity-90 mb-1">
            {getAlertMessage(param, old_value, new_value)}
          </p>
          <p className="text-sm opacity-75">
            Room 302A
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 mb-6">
          {/* Acknowledge Button */}
          <button
            onClick={handleAcknowledge}
            className="w-full bg-green-500 hover:bg-green-600 transition-colors rounded-2xl py-3 px-4 flex items-center justify-center gap-2 font-medium"
          >
            <span className="text-lg">✓</span>
            Acknowledge
          </button>

          {/* Snooze and Ignore Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleSnooze}
              className="flex-1 bg-orange-500 hover:bg-orange-600 transition-colors rounded-2xl py-3 px-4 flex items-center justify-center gap-2 font-medium"
            >
              <Pause className="w-4 h-4" />
              Snooze
            </button>
            <button
              onClick={handleIgnore}
              className="flex-1 bg-gray-600 hover:bg-gray-700 transition-colors rounded-2xl py-3 px-4 flex items-center justify-center gap-2 font-medium"
            >
              <X className="w-4 h-4" />
              Ignore
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-gray-400 text-sm">
          <p>HealthEcho Device v2.1</p>
          <p>Dr. Sarah Chen</p>
        </div>
      </div>
    </div>
  );
};

export default HealthEchoWearable;