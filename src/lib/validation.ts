import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  templateSlug: z.string().optional(),
  planSlug: z.string().optional(),
  brideName: z.string().optional(),
  groomName: z.string().optional(),
});

export const invitationUpdateSchema = z.object({
  slug: z.string().min(3).max(80).optional(),
  templateId: z.string().optional(),
  templateSlug: z.string().optional(),
  isPublished: z.boolean().optional(),
  brideName: z.string().min(1).max(80).optional(),
  groomName: z.string().min(1).max(80).optional(),
  brideParents: z.string().max(200).optional(),
  groomParents: z.string().max(200).optional(),
  heroTitle: z.string().max(120).optional(),
  welcomeMessage: z.string().max(500).optional(),
  familyMessage: z.string().max(500).optional(),
  storyText: z.string().max(1500).optional(),
  weddingDate: z.string().optional(),
  venueName: z.string().max(200).optional(),
  venueAddress: z.string().max(400).optional(),
  venueCity: z.string().max(100).optional(),
  googleMapsUrl: z.string().max(500).optional(),
  mapEmbedUrl: z.string().max(800).optional(),
  heroImage: z.string().max(500).optional(),
  backgroundImage: z.string().max(500).optional(),
  musicTitle: z.string().max(150).optional(),
  musicUrl: z.string().max(500).optional(),
  musicEnabled: z.boolean().optional(),
  primaryColor: z.string().max(30).nullable().optional(),
  secondaryColor: z.string().max(30).nullable().optional(),
  accentColor: z.string().max(30).nullable().optional(),
  bgColor: z.string().max(30).nullable().optional(),
  textColor: z.string().max(30).nullable().optional(),
  headingFont: z.string().max(60).optional(),
  scriptFont: z.string().max(60).optional(),
  bodyFont: z.string().max(60).optional(),
  allowPlusOnes: z.boolean().optional(),
  maxGuestsPerRsvp: z.number().int().min(1).max(20).optional(),
});

export const eventSchema = z.object({
  title: z.string().min(1, "Event title is required").max(100),
  date: z.string().min(1, "Event date is required").max(60),
  startTime: z.string().min(1, "Start time is required").max(40),
  endTime: z.string().max(40).nullable().optional(),
  venueName: z.string().min(1, "Venue name is required").max(150),
  address: z.string().max(300).optional().default(""),
  description: z.string().max(600).optional().default(""),
  imageUrl: z.string().max(500).nullable().optional(),
  mapsUrl: z.string().max(500).nullable().optional(),
  dressCode: z.string().max(120).nullable().optional(),
  sortOrder: z.number().int().optional(),
});

export const guestSchema = z.object({
  name: z.string().min(1, "Guest name is required").max(120),
  phone: z.string().max(40).nullable().optional(),
  email: z.string().email().or(z.literal("")).nullable().optional(),
  groupLabel: z.string().max(60).nullable().optional(),
  greeting: z.string().max(160).nullable().optional(),
  maxPartySize: z.number().int().min(1).max(20).optional(),
  status: z.enum(["PENDING", "SENT", "OPENED", "RESPONDED"]).optional(),
});

export const rsvpSchema = z.object({
  invitationId: z.string().min(1),
  guestToken: z.string().optional(),
  guestName: z.string().min(1, "Please enter your name").max(120),
  phone: z.string().max(40).optional(),
  email: z.string().email().or(z.literal("")).optional(),
  attendance: z.enum(["ATTENDING", "DECLINED", "MAYBE"]),
  partySize: z.number().int().min(1).max(20).default(1),
  message: z.string().max(800).optional(),
  dietaryNote: z.string().max(200).optional(),
});

export const supportRequestSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().max(40).optional(),
  subject: z.string().min(2).max(160),
  message: z.string().min(5).max(2000),
});
