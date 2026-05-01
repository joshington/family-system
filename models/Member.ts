import mongoose, { Schema, Document } from 'mongoose';

export interface IMember extends Document {
  _id: mongoose.Types.ObjectId;
  firstName: string;
  lastName: string;
  middleName?: string;
  gender: 'male' | 'female' | 'other';
  dateOfBirth?: Date;
  dateOfDeath?: Date;
  isAlive: boolean;
  phone?: string;
  email?: string;
  address?: string;
  occupation?: string;
  bio?: string;
  photo?: string;
  parentId?: mongoose.Types.ObjectId;
  spouseId?: mongoose.Types.ObjectId;
  generation: number;
  role: 'patriarch' | 'matriarch' | 'parent' | 'child' | 'spouse';
  createdAt: Date;
  updatedAt: Date;
}

const MemberSchema = new Schema<IMember>(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    middleName: { type: String, trim: true },
    gender: { type: String, enum: ['male', 'female', 'other'], required: true },
    dateOfBirth: { type: Date },
    dateOfDeath: { type: Date },
    isAlive: { type: Boolean, default: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: { type: String },
    occupation: { type: String },
    bio: { type: String },
    photo: { type: String },
    parentId: { type: Schema.Types.ObjectId, ref: 'Member', default: null },
    spouseId: { type: Schema.Types.ObjectId, ref: 'Member', default: null },
    generation: { type: Number, default: 1 },
    role: {
      type: String,
      enum: ['patriarch', 'matriarch', 'parent', 'child', 'spouse'],
      default: 'child',
    },
  },
  { timestamps: true }
);

export const Member =
  mongoose.models.Member || mongoose.model<IMember>('Member', MemberSchema);
