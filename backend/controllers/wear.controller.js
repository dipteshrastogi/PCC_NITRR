import cron from 'node-cron';
import Patient from '../models/patient.model.js';
import { io } from '../lib/socket.js';
import { createNotification } from './trigger.controller.js';

const handleNotificationAction = async (req, res) => {
    try {
        console.log(req.body)
        const { patientId, nurseId, action } = req.body;
        
        if (!patientId || !nurseId || !action) {
            console.log("I am here");
            return res.status(400).json({ error: 'Missing required fields' });
        }


        const patient = await Patient.findById(patientId);
        if (!patient) {
            return res.status(404).json({ error: 'Patient not found' });
        }

        if (action === 'ack') {
            // just want to save the notification here in the database
            const notifSource = req.body.notification || req.body;

            const allowedSeverities = ['low', 'medium', 'high', 'critical'];

            const newNotification = {
                param: notifSource.param ?? '',
                old_value: notifSource.old_value ?? null,
                new_value: notifSource.new_value ?? null,
                severity: allowedSeverities.includes(notifSource.severity) ? notifSource.severity : 'medium',
                timestamp: notifSource.timestamp ? new Date(notifSource.timestamp) : new Date(),
                source: notifSource.source ?? 'trigger-ui',
                message: notifSource.message ?? '',
            };

            patient.notifications.push(newNotification);
            await patient.save();

            // Broadcast to admin + nurse-dashboard
            const broadcastPayload = {
                type: 'notification_action',
                action,
                patient_id: patientId,
                nurse_id: nurseId,
                timestamp: new Date(),
            };
            io.emit('notification_action', broadcastPayload);
        }


        // If snooze, schedule re-trigger after 2 mins
        if (action === 'snooze') {
            const snoozeJob = cron.schedule('*/2 * * * *', async () => {
                console.log(`Re-triggering notification ${notificationId} for patient ${patientId}`);
                // Call your trigger logic again (reuse broadcastNotification)
                await createNotification({
                    patient_id: patientId,
                    param: notif.param,
                    old_value: notif.old_value,
                    new_value: notif.new_value,
                    severity: notif.severity,
                    message: notif.message,
                });
                // Stop the cron job after it runs once
                snoozeJob.stop();
            });
        }

        return res.json({ success: true, action });
    } catch (err) {
        console.error('Error handling wearable notification action:', err);
        return res.status(500).json({ error: 'Server error' });
    }
};

export {
    handleNotificationAction,
};