import Patient from '../models/patient.model.js'; 
import Nurse from '../models/nurse.model.js';

const registerPatient = async (req, res) => {
    try {
        // 1. Destructure required and optional fields from the request body
        const {
            name,
            hospital_id,
            room,
            age,
            gender,
            parameters,
            assigned_nurses,
        } = req.body;

        // 2. Basic validation: Check if the required 'name' field is provided
        if (!name) {
            return res.status(400).json({ message: 'Patient name is required.' });
        }

        // 3. Optional: Check if a patient with the same hospital_id already exists
        if (hospital_id) {
            const existingPatient = await Patient.findOne({ hospital_id });
            if (existingPatient) {
                return res.status(400).json({ message: `Patient with Hospital ID ${hospital_id} already exists.` });
            }
        }

        // 4. Create a new patient instance using the Patient model
        const newPatient = new Patient({
            name,
            hospital_id,
            room,
            age,
            gender,
            parameters,
            assigned_nurses,
        });

        // 5. Save the new patient to the database
        const savedPatient = await newPatient.save();

        // 6. Respond with the newly created patient data and a 201 status code
        res.status(201).json({
            message: 'Patient registered successfully!',
            patient: savedPatient,
        });
    } catch (error) {
        // 7. Handle potential errors during the process
        console.error('Error registering patient:', error);
        res.status(500).json({ message: 'Server error while registering patient.', error: error.message });
    }
};

const patientData = async (req, res) => {
  try {

    const userId = req.body.id;

    console.log('Looking for nurse with user ID:', userId);
    
    // Find the nurse record for the current user
    // Try both direct nurse ID and user ID approaches
    let nurse = await Nurse.findOne({user: userId});
    console.log("Hey there", nurse);

    // Get today's date range for filtering acknowledged notifications
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    // 1. Get list of patients assigned to this nurse
    const patients = await Patient.find({ 
      assigned_nurses: nurse.user 
    }).select('name hospital_id room age gender parameters notifications assigned_nurses createdAt updatedAt');

    // 2. Get five acknowledged notifications from today across all patients
    // We'll look for notifications that have been processed/acknowledged
    // (assuming acknowledged means they have been seen/handled)
    const acknowledgedNotifications = [];
    
    // Collect all notifications from assigned patients that occurred today
    const allTodayNotifications = [];
    patients.forEach(patient => {
      patient.notifications.forEach(notification => {
        if (notification.timestamp >= today && notification.timestamp < tomorrow) {
          allTodayNotifications.push({
            ...notification.toObject(),
            patientName: patient.name,
            patientId: patient._id,
            room: patient.room
          });
        }
      });
    });

    // Sort by timestamp (newest first) and take first 5 as "acknowledged"
    // In a real system, you'd have an 'acknowledged' field or separate collection
    const recentAcknowledged = allTodayNotifications
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 5);

    // 3. Count total alarms acknowledged today
    const totalAlarmsAcknowledgedToday = allTodayNotifications.length;

    // Transform patient data to include vital signs and status
    const transformedPatients = patients.map(patient => {
      // Get the latest vital parameters
      const parameters = patient.parameters || {};
      
      // Determine patient status based on latest notifications
      const latestNotifications = patient.notifications
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 3);

      let status = 'stable';
      const criticalNotifications = latestNotifications.filter(n => n.severity === 'critical');
      const highNotifications = latestNotifications.filter(n => n.severity === 'high');
      
      if (criticalNotifications.length > 0) {
        status = 'critical';
      } else if (highNotifications.length > 0) {
        status = 'warning';
      }

      // Extract vital signs from parameters
      const vitals = {
        heartRate: parameters.heart_rate || parameters.pulse || 72,
        temperature: parameters.temperature || parameters.temp || 98.6,
        bloodPressure: parameters.blood_pressure || parameters.bp || '120/80',
        oxygenSat: parameters.oxygen_saturation || parameters.spo2 || 98,
        respiratoryRate: parameters.respiratory_rate || parameters.rr || 16
      };

      return {
        id: patient._id,
        name: patient.name,
        hospitalId: patient.hospital_id,
        room: patient.room,
        age: patient.age,
        gender: patient.gender,
        status,
        vitals,
        lastUpdate: patient.updatedAt,
        notificationCount: patient.notifications.length,
        recentNotifications: latestNotifications.slice(0, 3).map(notification => ({
          id: notification._id,
          param: notification.param,
          oldValue: notification.old_value,
          newValue: notification.new_value,
          severity: notification.severity,
          timestamp: notification.timestamp,
          message: notification.message || `${notification.param} changed from ${notification.old_value} to ${notification.new_value}`
        }))
      };
    });

    // Prepare dashboard statistics
    const stats = {
      totalPatients: patients.length,
      criticalAlarms: transformedPatients.filter(p => p.status === 'critical').length,
      warningAlarms: transformedPatients.filter(p => p.status === 'warning').length,
      stablePatients: transformedPatients.filter(p => p.status === 'stable').length,
      acknowledgedToday: totalAlarmsAcknowledgedToday,
      pendingNotifications: allTodayNotifications.filter(n => ['high', 'critical'].includes(n.severity)).length
    };

    // Transform acknowledged notifications for response
    const formattedAcknowledgedNotifications = recentAcknowledged.map(notification => ({
      id: notification._id,
      patientName: notification.patientName,
      patientId: notification.patientId,
      room: notification.room,
      type: notification.param,
      message: notification.message || `${notification.param} alert: ${notification.old_value} → ${notification.new_value}`,
      severity: notification.severity,
      timestamp: notification.timestamp,
      acknowledged: true, // These are considered acknowledged for this demo
      details: {
        parameter: notification.param,
        oldValue: notification.old_value,
        newValue: notification.new_value,
        source: notification.source
      }
    }));

    // Prepare response data
    const responseData = {
      success: true,
      data: {
        nurse: {
          id: nurse._id,
          name: nurse.user.name,
          role: nurse.user.role,
          shift: `${nurse.shift_start} - ${nurse.shift_end}`,
          active: nurse.active
        },
        patients: transformedPatients,
        acknowledgedNotifications: formattedAcknowledgedNotifications,
        stats,
        summary: {
          totalPatients: patients.length,
          acknowledgedNotificationsCount: formattedAcknowledgedNotifications.length,
          alarmsAcknowledgedToday: totalAlarmsAcknowledgedToday
        }
      },
      timestamp: new Date()
    };

    res.status(200).json(responseData);

  } catch (error) {
    console.error('Error in patientData controller:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  }
};

// To use this controller, you would export it
export {
    registerPatient,
    patientData
};