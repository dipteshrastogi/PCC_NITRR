// models/Patient.js
import mongoose from 'mongoose';
const { Schema } = mongoose;


// Notification sub-schema
const notificationSchema = new Schema({
    param: { type: String, required: true, trim: true },
    old_value: { type: Schema.Types.Mixed, default: null },
    new_value: { type: Schema.Types.Mixed, default: null },
    severity: { type: String, enum: ['low','medium','high','critical'], default: 'medium' },
    timestamp: { type: Date, default: Date.now },
    source: { type: String, default: 'trigger-ui' },
    message: { type: String, trim: true },
}, { timestamps: false });

// Patient schema (includes notifications array)
const patientSchema = new Schema({
    name: { type: String, required: true, trim: true },
    hospital_id: { type: String, trim: true },
    room: { type: String, trim: true },
    age: { type: Number },
    gender: { type: String, trim: true },
    parameters: { type: Schema.Types.Mixed, default: {} },
    notifications: { type: [notificationSchema], default: [] },
    assigned_nurses: { type: [ { type: Schema.Types.ObjectId, ref: 'Nurse' } ], default: [] }
}, { timestamps: true });

const Patient = mongoose.model('Patient', patientSchema);

export default Patient;