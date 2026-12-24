import mongoose from 'mongoose';

export const APPLICATION_STATUSES = ['pending', 'reviewing', 'shortlisted', 'rejected', 'hired'];

const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'pending', index: true },
    coverLetter: { type: String, trim: true, maxlength: 5000, default: '' },
    resumeUrl: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

applicationSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.__v;
    return ret;
  },
});

const Application = mongoose.model('Application', applicationSchema);
export default Application;
