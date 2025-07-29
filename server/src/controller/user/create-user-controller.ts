import { Request, Response, NextFunction } from "express";
import { eq } from "drizzle-orm";
import { db } from "../../db/setup";
import { users } from "../../db/schema/users";
import { BadRequestError } from "../../core/api-error";
import { CreatedMsgResponse } from "../../core/api-response";
import bcrypt from "bcryptjs";
import createLogger from "../../utils/logger";

const logger = createLogger("create-user-controller");

type User = typeof users.$inferInsert;

export const handleCreateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { firstName, lastName, email, password, role } = req.body;

  try {
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (existingUser) {
      throw new BadRequestError("EMAIL_ALREADY_EXISTS", "Email already in use");
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password.toString(), salt);

    const newUser: User = {
      firstName,
      lastName,
      email,
      passwordHash: hashedPassword,
      role,
      isActive: true,
    };

    await db.insert(users).values(newUser);

    logger.info(`New user created: ${email}`);

    return new CreatedMsgResponse(
      "USER_CREATED",
      "User created successfully"
    ).send(res);
  } catch (error) {
    logger.error("Failed to create user", error);
    next(error);
  }
};
