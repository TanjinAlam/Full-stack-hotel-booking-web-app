import express, { Request, Response } from "express";
import Hotel from "../models/hotel";
import { BookingType, HotelSearchResponse } from "../shared/types";
import { param, validationResult } from "express-validator";
import Stripe from "stripe";
import verifyToken from "../middleware/auth";

const stripe = new Stripe(process.env.STRIPE_API_KEY as string);

const router = express.Router();


router.get("", async (req: Request, res: Response) => {
  try {
    const { limit = 10, cursor } = req.query;
    const limitNum = parseInt(limit as string, 10);

    let query = {};
    if (cursor) {
      query = { lastUpdated: { $lt: new Date(cursor as string) } };
    }

    const hotels = await Hotel.find(query).sort("-lastUpdated").limit(limitNum + 1);

    const hasMore = hotels.length > limitNum;
    const results = hasMore ? hotels.slice(0, limitNum) : hotels;
    const nextCursor = hasMore ? hotels[limitNum - 1].lastUpdated.toISOString() : null;

    res.json({ hotels: results, hasMore, nextCursor });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching hotels" });
  }
});


export default router;
