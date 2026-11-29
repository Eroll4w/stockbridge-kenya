import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma";

const router = Router();

// The frontend sends "identifier"; older code sent "email". Accept both.
const loginSchema = z
  .object({
    email: z.string().trim().email().optional(),
    identifier: z.string().trim().email().optional(),
    password: z.string().min(1),
  })
  .refine((d) => d.email || d.identifier);

const signupSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  password: z.string().min(8),
  facilityId: z.coerce.number().int().positive(),
});

function issue(user: {
  id: number;
  name: string;
  email: string;
  role: "PHARMACIST" | "ADMIN";
  facilityId: number;
}) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not configured");
  const token = jwt.sign(
    { id: user.id, role: user.role, facilityId: user.facilityId },
    secret,
    { expiresIn: "12h" }
  );
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      facilityId: user.facilityId,
    },
  };
}

router.post("/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Enter a valid email and password" });

    const email = (parsed.data.email || parsed.data.identifier)!;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    res.json(issue(user));
  } catch (err) {
    next(err);
  }
});

// Self-service signup creates PHARMACIST accounts only. Admins are created via seed/DB.
router.post("/signup", async (req, res, next) => {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Name, valid email, 8+ char password and facility ID are required" });
    }
    const { name, email, password, facilityId } = parsed.data;

    const facility = await prisma.facility.findUnique({ where: { id: facilityId } });
    if (!facility) return res.status(400).json({ error: "That facility ID does not exist" });

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: "An account with that email already exists" });

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: await bcrypt.hash(password, 10),
        role: "PHARMACIST",
        facilityId,
      },
    });
    res.status(201).json(issue(user));
  } catch (err) {
    next(err);
  }
});

export default router;
