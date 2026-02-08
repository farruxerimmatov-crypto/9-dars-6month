import type { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { CustomErrorHandler } from "../utils/custom-error-handler.js";
import logger from "../utils/logger.js";
import { Auth } from "../model/association.js";

// get profile
export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await Auth.findByPk(req.user?.id);
    if (!user) throw CustomErrorHandler.NotFound("User not found");

    res.status(200).json({
      id: user.id,
      username: user.username,
      email: user.email,
      birth_year: user.birth_year,
      role: user.role,
      userpic: user.userpic,
      adress: user.adress,
    });
  } catch (error: unknown) {
    logger.error("get profile error", error instanceof Error ? error.message : String(error));
    next(error);
  }
};

// change username
export const changeUsername = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username } = req.body;
    if (!username) throw CustomErrorHandler.BadRequest("username is required");

    const user = await Auth.findByPk(req.user?.id);
    if (!user) throw CustomErrorHandler.NotFound("User not found");

    await user.update({ username });
    logger.info("username updated for user:", user.id);

    res.status(200).json({ message: "username updated" });
  } catch (error: unknown) {
    logger.error("change username error", error instanceof Error ? error.message : String(error));
    next(error);
  }
};

// change birth year
export const changeBirthYear = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { birth_year } = req.body;
    if (!birth_year) throw CustomErrorHandler.BadRequest("birth_year is required");

    const user = await Auth.findByPk(req.user?.id);
    if (!user) throw CustomErrorHandler.NotFound("User not found");

    await user.update({ birth_year });

    res.status(200).json({ message: "birth_year updated" });
  } catch (error: unknown) {
    logger.error("change birth year error", error instanceof Error ? error.message : String(error));
    next(error);
  }
};

// change password
export const changePassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { current_password, new_password, confirm_password } = req.body;

    const user = await Auth.findByPk(req.user?.id);
    if (!user) throw CustomErrorHandler.NotFound("User not found");

    if (new_password !== confirm_password) {
      throw CustomErrorHandler.BadRequest("Passwords do not match");
    }

    if (current_password === new_password) {
      throw CustomErrorHandler.BadRequest("New password must be different");
    }

    const match = await bcrypt.compare(current_password, user.password);
    if (!match) throw CustomErrorHandler.UnAuthorized("Invalid password");

    const hash = await bcrypt.hash(new_password, 14);
    await user.update({ password: hash });

    res.status(200).json({ message: "password changed" });
  } catch (error: unknown) {
    logger.error("change password error", error instanceof Error ? error.message : String(error));
    next(error);
  }
};

// change email
export const changeEmail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { new_email, current_password } = req.body;

    const user = await Auth.findByPk(req.user?.id);
    if (!user) throw CustomErrorHandler.NotFound("User not found");

    if (!new_email || !current_password) {
      throw CustomErrorHandler.BadRequest("Email and password are required");
    }

    const emailExists = await Auth.findOne({ where: { email: new_email } });
    if (emailExists) throw CustomErrorHandler.BadRequest("email already exists");

    const match = await bcrypt.compare(current_password, user.password);
    if (!match) throw CustomErrorHandler.UnAuthorized("Invalid password");

    await user.update({ email: new_email, isVerified: false });
    logger.info(`Email changed from ${user.email} to ${new_email}`);

    res.clearCookie("access_token");
    res.clearCookie("refresh_token");

    res.status(200).json({ message: "email changed, please verify your new email" });
  } catch (error: unknown) {
    logger.error("change email error", error instanceof Error ? error.message : String(error));
    next(error);
  }
};

// change userpic
export const changeUserpic = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) return res.status(400).json({ message: "file not uploaded" });

    const user = await Auth.findByPk(req.user?.id);
    if (!user) throw CustomErrorHandler.NotFound("User not found");

    const path = "../upload/images/" + req.file.filename;
    await user.update({ userpic: path });

    res.status(200).json({ message: "userpic updated", userpic: path });
  } catch (error: unknown) {
    logger.error("change userpic error", error instanceof Error ? error.message : String(error));
    next(error);
  }
};

// change adress
export const changeAdress = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { adress } = req.body;
    if (!adress) throw CustomErrorHandler.BadRequest("adress is required");

    const user = await Auth.findByPk(req.user?.id);
    if (!user) throw CustomErrorHandler.NotFound("User not found");

    await user.update({ adress });

    res.status(200).json({ message: "adress changed" });
  } catch (error: unknown) {
    logger.error("change adress error", error instanceof Error ? error.message : String(error));
    next(error);
  }
};
