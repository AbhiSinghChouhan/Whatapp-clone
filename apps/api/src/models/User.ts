import mongoose, { Document, Schema } from "mongoose";

export interface IUser extends Document {
  phone: string;
  password: string;
  name?: string;
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      unique: true,
      index: true,
      trim: true,
      validate: {
        validator: function (v: string) {
          // Basic phone validation: 10-15 characters, can include +, digits, spaces, hyphens
          return /^\+?[1-9]\d{9,14}$/.test(v.replace(/[\s-]/g, ""));
        },
        message: "Phone number must be 10-15 digits and may include country code",
      },
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false, // Don't include password in queries by default
    },
    name: {
      type: String,
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

// Index for phone lookup performance
userSchema.index({ phone: 1 });

export const User = mongoose.model<IUser>("User", userSchema);

