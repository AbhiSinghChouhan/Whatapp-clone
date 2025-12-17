import { Request, Response, NextFunction } from "express";
import { signup, login } from "../services/auth.service";
import { generateToken } from "../services/jwt.service";
import { ApiResponse, AuthResponse } from "../types";

export const signupHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { phone, password, name } = req.body;

    const user = await signup(phone, password, name);
    const token = generateToken(user._id);

    const response: ApiResponse<AuthResponse> = {
      status: "success",
      data: {
        user,
        token,
      },
    };

    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

export const loginHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { phone, password } = req.body;

    const user = await login(phone, password);
    const token = generateToken(user._id);

    const response: ApiResponse<AuthResponse> = {
      status: "success",
      data: {
        user,
        token,
      },
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

