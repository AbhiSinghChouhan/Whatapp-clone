import bcrypt from "bcrypt";
import { User, IUser } from "../models/User";
import { User as UserType } from "../types";
import { AppError } from "../middleware/errorHandler";

const SALT_ROUNDS = 10;

// Helper to convert IUser to User type (without password)
const toUserType = (user: IUser): UserType => {
  const userObj = user.toObject();
  const { password, ...userWithoutPassword } = userObj;
  return {
    ...userWithoutPassword,
    _id: user._id.toString(),
  } as UserType;
};

export const signup = async (
  phone: string,
  password: string,
  name?: string
): Promise<UserType> => {
  // Validate phone format (basic check)
  const cleanPhone = phone.replace(/[\s-]/g, "");
  if (!/^\+?[1-9]\d{9,14}$/.test(cleanPhone)) {
    const error = new Error("Invalid phone number format") as AppError;
    error.statusCode = 400;
    error.code = "INVALID_PHONE";
    throw error;
  }

  // Check if user already exists
  const existingUser = await User.findOne({ phone: cleanPhone });
  if (existingUser) {
    const error = new Error("Phone number already registered") as AppError;
    error.statusCode = 409;
    error.code = "PHONE_EXISTS";
    throw error;
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  // Create user
  const user = new User({
    phone: cleanPhone,
    password: hashedPassword,
    name: name?.trim(),
    status: "active",
  });

  try {
    const savedUser = await user.save();
    return toUserType(savedUser);
  } catch (err) {
    // Handle duplicate key error (in case of race condition)
    if (err instanceof Error && "code" in err && err.code === 11000) {
      const error = new Error("Phone number already registered") as AppError;
      error.statusCode = 409;
      error.code = "PHONE_EXISTS";
      throw error;
    }
    throw err;
  }
};

export const login = async (phone: string, password: string): Promise<UserType> => {
  // Clean phone number
  const cleanPhone = phone.replace(/[\s-]/g, "");

  // Find user by phone (include password field)
  const user = await User.findOne({ phone: cleanPhone }).select("+password");
  if (!user) {
    const error = new Error("Invalid phone number or password") as AppError;
    error.statusCode = 401;
    error.code = "INVALID_CREDENTIALS";
    throw error;
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    const error = new Error("Invalid phone number or password") as AppError;
    error.statusCode = 401;
    error.code = "INVALID_CREDENTIALS";
    throw error;
  }

  // Check if user is active
  if (user.status !== "active") {
    const error = new Error("Account is inactive") as AppError;
    error.statusCode = 403;
    error.code = "ACCOUNT_INACTIVE";
    throw error;
  }

  return toUserType(user);
};

export const getUserById = async (userId: string): Promise<UserType | null> => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      return null;
    }
    return toUserType(user);
  } catch (error) {
    return null;
  }
};

