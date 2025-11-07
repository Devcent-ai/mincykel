import { AppDataSource } from "../data-source";
import { In, Repository } from "typeorm";
import { QueryBuilder } from "../utils/QueryBuilder";
import { Booking, BookingStatus, PaymentStatus } from "../entities/Booking";
import Stripe from "stripe";
import { asyncHandler } from "../utils/async-handler";
import { Request, Response } from "express";
import { Bike, BikeStatus } from "../entities/Bike";
import cron from "node-cron";
import getPdf from "../lib/getInvoice";
import getLeaseAgreementPdf from "../lib/getLeaseAgreement";
import { BadRequestError } from "../errors/http.errors";

// Initialize Stripe only if STRIPE_SECRET_KEY is provided
const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is not configured. Please set it in your .env file.");
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY);
};

const getFileUrl = (file) => {
  if (!file) {
    return "";
  }
  const backendUrl = "https://mincycel-l209l.sevalla.storage";

  // remove /api
  const url = backendUrl?.replace(/\/api$/, "");
  // @ts-ignore
  return file ? (file.startsWith("/") ? `${url}${file}` : file) : undefined;
};

function dollarsToCents(dollars: number) {
  return Math.round(parseFloat(dollars.toString()) * 100);
}

export class BookingController {
  private repository: Repository<Booking> =
    AppDataSource.getRepository(Booking);
  private queryBuilder: QueryBuilder<Booking>;

  constructor() {
    this.queryBuilder = new QueryBuilder(this.repository, {
      alias: "bookings",
      defaultLimit: 25,
      maxLimit: 100,
      defaultSortBy: "createdAt",
      defaultOrder: "DESC",
      searchableFields: ["bikeId", "userId"],
      allowedSortFields: ["createdAt", "updatedAt", "startTime", "endTime"],
      filterableFields: ["status", "paymentStatus", "bikeId", "userId"],
    });
  }

  private format = (data: any) => {
    return {
      ...data,
    };
  };

  create = asyncHandler(async (request: Request, response: Response) => {
    const {
      bikeId,
      startTime,
      endTime,
      totalAmount,
      discountAmount = 0,
      days,
      hours, // New: hours parameter for hourly pricing
      pickupTime,
      returnTime,
      intendedUse,
      termsAgreed,
      lesseeSignature,
      inspectionChecklistBefore,
    } = request.body;

    const userId = request?.user?.id;

    // Validate required fields
    if (!userId) {
      throw new BadRequestError("User authentication required");
    }

    if (!bikeId) {
      throw new BadRequestError("Bike ID is required");
    }

    if (!startTime || !endTime) {
      throw new BadRequestError("Start time and end time are required");
    }

    if (!totalAmount || totalAmount <= 0) {
      throw new BadRequestError("Valid total amount is required. Please check your booking details.");
    }

    // Validate discount amount is not negative and not greater than total
    if (discountAmount < 0) {
      throw new BadRequestError("Discount amount cannot be negative.");
    }
    
    if (discountAmount > totalAmount) {
      throw new BadRequestError("Discount amount cannot exceed total amount.");
    }

    // Convert dates to Date objects if they're strings
    let startDate = startTime instanceof Date ? startTime : new Date(startTime);
    let endDate = endTime instanceof Date ? endTime : new Date(endTime);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      throw new BadRequestError("Invalid date format. Please ensure dates are valid.");
    }

    // Ensure dates are not in the past (allow current date)
    const now = new Date();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDateOnly = new Date(startDate);
    startDateOnly.setHours(0, 0, 0, 0);
    
    // Check if start date is in the past (not including today)
    if (startDateOnly < today) {
      throw new BadRequestError("Start date cannot be in the past. Please select today or a future date.");
    }

    // Validate 15-minute minimum buffer if booking for today
    if (startDateOnly.getTime() === today.getTime()) {
      const minTime = new Date(now.getTime() + 15 * 60 * 1000); // 15 minutes from now
      if (startDate < minTime) {
        throw new BadRequestError(
          `Pickup time must be at least 15 minutes from now. Minimum time: ${minTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
        );
      }
    }

    // If pickupTime and returnTime are provided, combine them with the dates
    if (pickupTime && returnTime) {
      try {
        // Parse pickup time (format: "HH:MM" or "HH:MM:SS")
        const pickupTimeParts = pickupTime.split(':');
        const pickupHours = parseInt(pickupTimeParts[0] || "0", 10);
        const pickupMinutes = parseInt(pickupTimeParts[1] || "0", 10);
        
        if (isNaN(pickupHours) || isNaN(pickupMinutes) || pickupHours < 0 || pickupHours > 23 || pickupMinutes < 0 || pickupMinutes > 59) {
          throw new BadRequestError("Invalid pickup time format. Please use HH:MM format.");
        }
        
        startDate = new Date(startDate);
        startDate.setHours(pickupHours, pickupMinutes, 0, 0);

        // Parse return time (format: "HH:MM" or "HH:MM:SS")
        const returnTimeParts = returnTime.split(':');
        const returnHours = parseInt(returnTimeParts[0] || "0", 10);
        const returnMinutes = parseInt(returnTimeParts[1] || "0", 10);
        
        if (isNaN(returnHours) || isNaN(returnMinutes) || returnHours < 0 || returnHours > 23 || returnMinutes < 0 || returnMinutes > 59) {
          throw new BadRequestError("Invalid return time format. Please use HH:MM format.");
        }
        
        endDate = new Date(endDate);
        endDate.setHours(returnHours, returnMinutes, 0, 0);
      } catch (error: any) {
        // If it's already a BadRequestError, rethrow it
        if (error instanceof BadRequestError) {
          throw error;
        }
        // If time parsing fails, use dates as-is
        console.warn("Failed to parse pickup/return times, using dates only:", error);
      }
    }

    if (endDate <= startDate) {
      const startTimeStr = startDate.toLocaleString();
      const endTimeStr = endDate.toLocaleString();
      throw new BadRequestError(
        `End time (${endTimeStr}) must be after start time (${startTimeStr}). Please ensure return time is after pickup time.`
      );
    }

    // Validate that booking duration is reasonable (e.g., not more than 1 year)
    const maxDuration = 365 * 24 * 60 * 60 * 1000; // 1 year in milliseconds
    const duration = endDate.getTime() - startDate.getTime();
    if (duration > maxDuration) {
      throw new BadRequestError("Booking duration cannot exceed 1 year. Please select a shorter period.");
    }

    // Check if bike is available
    const bike = await AppDataSource.getRepository(Bike).findOne({
      where: { id: bikeId },
    });

    if (!bike) {
      throw new BadRequestError("Bike not found");
    }

    if (bike.status !== BikeStatus.AVAILABLE) {
      throw new BadRequestError("Bike is not available");
    }

    // Check for conflicting bookings
    const conflictingBooking = await AppDataSource.getRepository(Booking)
      .createQueryBuilder("booking")
      .where("booking.bikeId = :bikeId", { bikeId })
      .andWhere("booking.status IN (:...statuses)", {
        statuses: [BookingStatus.CONFIRMED, BookingStatus.ACTIVE],
      })
      .andWhere(
        "(booking.startTime < :endTime AND booking.endTime > :startTime)",
        { startTime: startDate, endTime: endDate }
      )
      .getOne();

    if (conflictingBooking) {
      throw new BadRequestError(
        "Bike is already booked for the selected time period"
      );
    }

    // Calculate hours if not provided (for backward compatibility)
    let calculatedHours = hours;
    if (!calculatedHours && startDate && endDate) {
      const diffMs = endDate.getTime() - startDate.getTime();
      calculatedHours = Math.ceil(diffMs / (1000 * 60 * 60)); // Round up to nearest hour
      calculatedHours = Math.max(1, calculatedHours); // Minimum 1 hour
    }

    // Create booking
    const bookingData = this.repository.create({
      userId,
      bikeId,
      startTime: startDate,
      endTime: endDate,
      totalAmount: parseFloat(totalAmount.toString()),
      discountAmount: parseFloat((discountAmount || 0).toString()),
      status: BookingStatus.PENDING,
      paymentStatus: PaymentStatus.PENDING,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
      days: days ? parseFloat(days.toString()) : (calculatedHours ? Math.ceil(calculatedHours / 24) : null), // Calculate days from hours if needed
      pickupTime: pickupTime || null,
      returnTime: returnTime || null,
      intendedUse: intendedUse || null,
      termsAgreed: termsAgreed || false,
      termsAgreedAt: termsAgreed ? new Date() : null,
      lesseeSignature: lesseeSignature || null,
      inspectionChecklistBefore: inspectionChecklistBefore || null,
    });

    const booking = await this.repository.save(bookingData);

    try {
      const checkout = await this.checkout(booking, bike);
      return response.json(checkout);
    } catch (error: any) {
      // If checkout fails, delete the booking to prevent orphaned records
      await this.repository.remove(booking);
      throw error; // Re-throw to be handled by error middleware
    }
  });

  checkout = async (booking: Booking, bike: Bike) => {
    try {
      // Validate Stripe configuration early
      if (!process.env.STRIPE_SECRET_KEY) {
        throw new BadRequestError("Stripe payment is not configured. Please contact support.");
      }

      const stripe = getStripe();

      // Validate booking amount
      if (!booking.totalAmount || booking.totalAmount <= 0) {
        throw new BadRequestError("Invalid booking amount. Please check your booking details.");
      }

      // Get bike image URL safely
      let bikeImageUrl = "";
      if (bike.images && Array.isArray(bike.images) && bike.images.length > 0) {
        const firstImage = bike.images[0];
        // bike.images is typed as string[], so firstImage should be a string
        if (firstImage && typeof firstImage === "string") {
          bikeImageUrl = getFileUrl(firstImage);
        } else if (firstImage && typeof firstImage === "object" && firstImage !== null) {
          // Handle edge case where data might be malformed (object instead of string)
          const imageObj = firstImage as any;
          if (imageObj && imageObj.path) {
            bikeImageUrl = getFileUrl(imageObj.path);
          }
        }
      }

      const lineItems = [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${bike.brand || "Bike"} | ${bike.model || "Unknown"}`,
              description: bike.description || "Bike rental",
              ...(bikeImageUrl ? { images: [bikeImageUrl] } : {}),
            },
            unit_amount: dollarsToCents(booking?.totalAmount || 0), // Amount in cents
          },
          quantity: Number(1),
        },
      ];

      // Get APP_URL with fallback
      const appUrl = process.env.APP_URL || process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || "http://localhost:3000";

      const session = await stripe.checkout.sessions.create({
        success_url: `${appUrl}/checkout_success?bookingId=${booking.id}`,
        cancel_url: `${appUrl}/bikes/${booking?.bikeId}`,
        line_items: lineItems,
        mode: "payment",
        metadata: {
          bookingId: booking.id.toString(),
        },
      });

      if (!session.url) {
        throw new BadRequestError("Failed to create Stripe checkout session. Please try again.");
      }

      return { url: session.url };
    } catch (error: any) {
      console.error("Checkout error:", error);
      
      // If it's already a BadRequestError, rethrow it
      if (error instanceof BadRequestError) {
        throw error;
      }
      
      // Handle Stripe-specific errors
      if (error.type === "StripeInvalidRequestError") {
        throw new BadRequestError(`Payment error: ${error.message || "Invalid payment request"}`);
      }
      
      // Generic error
      throw new BadRequestError(
        error.message || "Failed to create payment session. Please try again."
      );
    }
  };

  handleWebhook = asyncHandler(async (request: any, response: Response) => {
    try {
      const stripe = getStripe();
      const signature = request.headers["stripe-signature"] as string;

      let event: Stripe.Event;

      const rawBody = request?.rawBody; // Use the raw body

      try {
        if (!process.env.STRIPE_WEBHOOK_SECRET) {
          throw new Error("STRIPE_WEBHOOK_SECRET is not configured");
        }
        event = stripe.webhooks.constructEvent(
          rawBody,
          signature,
          process.env.STRIPE_WEBHOOK_SECRET!
        );
      } catch (err) {
        throw new Error(`Webhook signature verification failed: ${err}`);
      }

      switch (event.type) {
        case "checkout.session.completed":
          console.log("Checkout session completed");
          await this.handleCheckoutSessionCompleted(
            event.data.object as Stripe.Checkout.Session
          );
          break;
        case "checkout.session.expired":
          console.log("Checkout session expired");
          await this.handleCheckoutSessionExpired(
            event.data.object as Stripe.Checkout.Session
          );
          break;
        default:
          console.log(`Unhandled event type ${event.type}`);
      }

      response.json({ received: true });
    } catch (error) {
      console.error("Webhook error:", error);
      response.status(400).json({
        success: false,
        message: error instanceof Error ? error.message : "Webhook failed",
      });
    }
  });

  private async handleCheckoutSessionCompleted(
    session: Stripe.Checkout.Session
  ): Promise<void> {
    const bookingId = parseInt(session.metadata!.bookingId);
    await this.repository.update(bookingId, {
      status: BookingStatus.CONFIRMED,
      paymentStatus: PaymentStatus.PAID,
    });
  }

  private async handleCheckoutSessionExpired(
    session: Stripe.Checkout.Session
  ): Promise<void> {
    const bookingId = parseInt(session.metadata!.bookingId);
    await this.repository.update(bookingId, {
      status: BookingStatus.CANCELLED,
      paymentStatus: PaymentStatus.FAILED,
    });
  }

  async confirmBooking(bookingId: number): Promise<Booking> {
    const booking = await this.repository.findOne({
      where: { id: bookingId },
      relations: ["bike"],
    });

    if (!booking) {
      throw new Error("Booking not found");
    }

    booking.status = BookingStatus.CONFIRMED;
    booking.paymentStatus = PaymentStatus.PAID;

    // Mark bike as unavailable during the booking period
    await AppDataSource.getRepository(Bike).update(booking.bikeId, {
      status: BikeStatus.UNAVAILABLE,
    });

    return await this.repository.save(booking);
  }

  private async expireAbandonedBookings(): Promise<number> {
    const expiredBookings = await this.repository
      .createQueryBuilder("booking")
      .where("booking.status = :status", { status: BookingStatus.PENDING })
      .andWhere("booking.paymentStatus = :paymentStatus", {
        paymentStatus: PaymentStatus.PENDING,
      })
      .andWhere("booking.expiresAt < :now", { now: new Date() })
      .getMany();

    if (expiredBookings.length === 0) {
      return 0;
    }

    // Update expired bookings
    await this.repository.update(
      { id: In(expiredBookings.map((b) => b.id)) },
      {
        status: BookingStatus.EXPIRED,
        paymentStatus: PaymentStatus.EXPIRED,
      }
    );

    return expiredBookings.length;
  }

  startCleanupScheduler(): void {
    console.log("Starting booking cleanup scheduler");
    cron.schedule("*/5 * * * *", async () => {
      try {
        console.log("Running booking cleanup job...");
        await this.expireAbandonedBookings();
      } catch (error) {
        console.error("Cleanup job failed:", error);
      }
    });

    console.log("Booking cleanup scheduler started");
  }

  runCleanup = asyncHandler(async (request: Request, response: Response) => {
    await this.expireAbandonedBookings();
    response.json({ message: "Cleanup completed successfully" });
  });

  getOne = asyncHandler(async (request: Request, response: Response) => {
    const booking = await this.repository.findOne({
      where: { id: parseInt(request.params.id) },
      relations: ["bike", "bike.address"],
    });

    if (!booking) {
      throw new Error("Booking not found");
    }

    response.json(this.format(booking));
  });

  downloadInvoice = asyncHandler(async (req: Request, res: Response) => {
    const bookingId = parseInt(req.params.id);

    const booking = await this.repository.findOne({
      where: { id: bookingId },
      relations: ["bike", "bike.address", "user"],
    });

    if (!booking) {
      throw new Error("Booking not found");
    }

    console.log("Booking found:", booking);

    const pdf = await getPdf(booking);

    res.set("Content-Type", "application/pdf");
    res.set("Content-Disposition", "attachment; filename=invoice.pdf");

    // Pipe the PDF stream to the response
    pdf.pipe(res);
    pdf.on("end", () => console.log("PDF stream finished"));
  });

  downloadLeaseAgreement = asyncHandler(async (req: Request, res: Response) => {
    const bookingId = parseInt(req.params.id);

    const booking = await this.repository.findOne({
      where: { id: bookingId },
      relations: ["bike", "bike.address", "bike.owner", "user"],
    });

    if (!booking) {
      throw new Error("Booking not found");
    }

    const pdf = await getLeaseAgreementPdf(booking);

    res.set("Content-Type", "application/pdf");
    res.set("Content-Disposition", `attachment; filename=lease-agreement-${bookingId}.pdf`);

    // Pipe the PDF stream to the response
    pdf.pipe(res);
    pdf.on("end", () => console.log("Lease agreement PDF stream finished"));
  });

  getMyBookings = asyncHandler(async (request: Request, response: Response) => {
    const bookings = await this.repository.find({
      where: {
        userId: request.user.id,
        // status is confirmed, active, completed
        status: In([
          BookingStatus.CONFIRMED,
          BookingStatus.ACTIVE,
          BookingStatus.COMPLETED,
        ]),
      },
      relations: ["bike", "bike.address"],
    });

    response.json(bookings.map(this.format));
  });
}
