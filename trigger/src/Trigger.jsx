import React, { useState } from 'react';
import { MapPin, Moon, Filter, Zap, Bell } from 'lucide-react';
import axios from "axios";

const HealthCard = ({
  title,
  location,
  isDoNotDisturb,
  onDoNotDisturbToggle,
  isFilterActive,
  isHapticOn,
  onHapticToggle,
  triggerText,
  onTriggerAlert
}) => {
  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4 mb-4 max-w-md">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-semibold">H</span>
          </div>
          <span className="font-semibold text-gray-800">{title}</span>
        </div>
        <div className="flex items-center gap-1 text-gray-600 text-sm">
          <MapPin size={14} />
          <span>{location}</span>
        </div>
      </div>

      {/* Settings Row */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-6">
          {/* Do Not Disturb */}
          <div className="flex items-center gap-2">
            <Moon size={16} className="text-gray-600" />
            <span className="text-sm text-gray-600">Do Not Disturb</span>
            <button
              onClick={onDoNotDisturbToggle}
              className={`w-8 h-4 rounded-full transition-colors ${isDoNotDisturb ? 'bg-purple-600' : 'bg-gray-300'
                }`}
            >
              <div
                className={`w-3 h-3 bg-white rounded-full transition-transform ${isDoNotDisturb ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Haptic Row */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-600" />
          <span className="text-sm text-gray-600">AI Filter:</span>
          <span className={`text-sm font-medium ${isFilterActive ? 'text-green-600' : 'text-gray-400'}`}>
            {isFilterActive ? 'Active' : 'Inactive'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Zap size={16} className="text-gray-600" />
          <span className="text-sm text-gray-600">Haptic:</span>
          <button
            onClick={onHapticToggle}
            className={`text-sm font-medium ${isHapticOn ? 'text-green-600' : 'text-gray-400'}`}
          >
            {isHapticOn ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      {/* Trigger Button */}
      <button
        onClick={onTriggerAlert}
        className="w-full flex items-center justify-center gap-2 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
      >
        <Bell size={16} className="text-gray-600" />
        <span className="text-gray-700 font-medium">{triggerText}</span>
      </button>
    </div>
  );
};

const Trigger = () => {
  const [cards, setCards] = useState([
    {
      id: 1,
      title: 'HealthEcho',
      location: 'ICU Floor 2',
      isDoNotDisturb: false,
      isFilterActive: true,
      isHapticOn: true,
      triggerText: 'Trigger Test Alert',
      patient_id: "68d125a18d76497b4f95f577",
      param: "oxygen_saturation",
      old_value: 98,
      new_value: 85,
      severity: "low"
    },
    {
      id: 2,
      title: 'HealthEcho',
      location: 'ICU Floor 3',
      isDoNotDisturb: true,
      isFilterActive: false,
      isHapticOn: false,
      triggerText: 'Trigger Test Alert',
      patient_id: "68d125a18d76497b4f95f578",
      param: "heart_rate",
      old_value: 72,
      new_value: 120,
      severity: "high"
    },
    {
      id: 3,
      title: 'HealthEcho',
      location: 'Emergency Room',
      isDoNotDisturb: false,
      isFilterActive: true,
      isHapticOn: true,
      triggerText: 'Trigger Test Alert',
      patient_id: "68d125a18d76497b4f95f579",
      param: "blood_pressure",
      old_value: "120/80",
      new_value: "160/100",
      severity: "medium"
    },
    {
      id: 4,
      title: 'HealthEcho',
      location: 'Surgery Ward',
      isDoNotDisturb: true,
      isFilterActive: true,
      isHapticOn: false,
      triggerText: 'Trigger Test Alert',
      patient_id: "68d125a18d76497b4f95f580",
      param: "temperature",
      old_value: 98.6,
      new_value: 103.2,
      severity: "high"
    },
    {
      id: 5,
      title: 'HealthEcho',
      location: 'Pediatric Unit',
      isDoNotDisturb: false,
      isFilterActive: false,
      isHapticOn: true,
      triggerText: 'Trigger Test Alert',
      patient_id: "68d125a18d76497b4f95f581",
      param: "respiration_rate",
      old_value: 20,
      new_value: 30,
      severity: "low"
    }
  ]);

  const updateCard = (id, updates) => {
    setCards(prev =>
      prev.map(card =>
        card.id === id ? { ...card, ...updates } : card
      )
    );
  };

  const handleDoNotDisturbToggle = (id) => {
    updateCard(id, {
      isDoNotDisturb: !cards.find(card => card.id === id).isDoNotDisturb
    });
  };

  const handleHapticToggle = (id) => {
    updateCard(id, {
      isHapticOn: !cards.find(card => card.id === id).isHapticOn
    });
  };

  const handleTriggerAlert = async (id) => {
    const card = cards.find(c => c.id === id);
    if (!card) return;

    const formData = {
      patient_id: card.patient_id,
      param: card.param,
      old_value: card.old_value,
      new_value: card.new_value,
      severity: card.severity
    };

    try {
      const response = await axios.post('http://localhost:5000/api/trigger', formData, {
        headers: {
          'Content-Type': 'application/json'
        },
        withCredentials: true
      });

      console.log("Data sent successfully:", response.data);
    } catch (error) {
      console.error("Error sending data:", error.response?.data || error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          HealthEcho Trigger Page
        </h1>
        <div className="grid gap-4">
          {cards.map((card) => (
            <HealthCard
              key={card.id}
              title={card.title}
              location={card.location}
              isDoNotDisturb={card.isDoNotDisturb}
              onDoNotDisturbToggle={() => handleDoNotDisturbToggle(card.id)}
              isFilterActive={card.isFilterActive}
              isHapticOn={card.isHapticOn}
              onHapticToggle={() => handleHapticToggle(card.id)}
              triggerText={card.triggerText}
              onTriggerAlert={() => handleTriggerAlert(card.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Trigger;
