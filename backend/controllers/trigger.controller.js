import { io } from '../lib/socket.js';

const createNotification = async (req, res) => {
    try {
        const body = req.body;
        const { patient_id, param } = body;
        console.log("Hola");

        // minimal validation
        if (!patient_id || typeof patient_id !== 'string') {
            return res.status(400).json({ error: 'patient_id is required and must be a string' });
        }
        if (!param || typeof param !== 'string') {
            return res.status(400).json({ error: 'param is required and must be a string' });
        }

        // build payload to emit
        const payload = {
            patient_id,
            param,
            old_value: body.old_value ?? null,
            new_value: body.new_value ?? null,
            severity: body.severity ?? 'medium',
            timestamp: new Date().toISOString(),
        };

        // emit to all connected sockets
        try {
            io.emit('newNotification', payload);
        } catch (emitErr) {
            console.warn('Warning: socket broadcast failed', emitErr);
            // do not fail the request because of emit failure; respond with 500 if you want stricter behavior
        }

        return res.status(200).json({ ok: true, emitted: true, payload });
    } catch (err) {
        console.error('createNotification error', err);
        return res.status(500).json({ error: 'internal_server_error' });
    }
};

export {
    createNotification,
};