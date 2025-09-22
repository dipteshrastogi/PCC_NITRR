import mongoose from 'mongoose';
const { Schema } = mongoose;

const nurseSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    shift_start: { type: String, trim: true },
    shift_end: { type: String, trim: true },
    active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Nurse', nurseSchema);