import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Job title is required'], trim: true, maxlength: 140 },
    company: { type: String, required: true, trim: true, maxlength: 140 },
    location: { type: String, required: [true, 'Location is required'], trim: true, maxlength: 120 },
    remote: { type: Boolean, default: false },
    type: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship'],
      default: 'Full-time',
    },
    level: {
      type: String,
      enum: ['Entry level', 'Mid level', 'Senior', 'Lead'],
      default: 'Mid level',
    },
    minExperience: { type: Number, default: 0, min: 0, max: 40 },
    salaryMin: { type: Number, default: 0, min: 0 },
    salaryMax: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: 'USD', maxlength: 6 },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      maxlength: 12000,
    },
    responsibilities: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    skills: { type: [String], default: [] },
    status: { type: String, enum: ['open', 'closed'], default: 'open', index: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', company: 'text', skills: 'text', description: 'text' });

jobSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.__v;
    return ret;
  },
});

const Job = mongoose.model('Job', jobSchema);
export default Job;
