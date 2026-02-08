import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();
import { CustomErrorHandler } from "./custom-error-handler.js";

export const sendMessage = async (email: string, code: string) => {
  if (!process.env.APP_KEY) {
    throw CustomErrorHandler.BadRequest("APP_KEY is not defined in .env");
  }

  try {
    const transporter = nodemailer.createTransport({
      host: "erimmatovfarrux.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: "erimmatovfarrux@gmail.com",
        pass: process.env.APP_KEY as string,
      },
    });

    return await transporter.sendMail({
      from: "erimmatovfarrux@gmail.com",
      to: email,
      subject: "backend",
      text: "-",
      html: `<h1>Salom Farrux<h1>`
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw CustomErrorHandler.BadRequest(message);
  }
};