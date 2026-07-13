import cors from "cors";
import express from "express";
import pkg from "@prisma/client";
const { PrismaClient } = pkg;
const app = express();
const prisma = new PrismaClient();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors({ origin: "*" }));
app.use(express.json());

const VALID_ROOM_STATUSES = new Set(["AVAILABLE", "OCCUPIED", "MAINTENANCE"]);
const VALID_BOOKING_STATUSES = new Set(["ACTIVE", "COMPLETED"]);
const VALID_REPORT_PERIODS = new Set(["daily", "weekly", "monthly"]);

function parseDate(value) {
  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getReportRange(period) {
  const end = new Date();
  const start = new Date(end);

  if (period === "daily") {
    start.setHours(0, 0, 0, 0);
  } else if (period === "weekly") {
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
  } else {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  }

  return { start, end };
}

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/api/rooms", async (_req, res) => {
  try {
    const rooms = await prisma.room.findMany({
      orderBy: [{ floor: "asc" }, { roomNumber: "asc" }],
    });
    return res.status(200).json(rooms);
  } catch (error) {
    console.error("GET /api/rooms failed:", error);
    return res.status(500).json({ error: "Unable to fetch rooms." });
  }
});

app.patch("/api/rooms/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!id || !VALID_ROOM_STATUSES.has(status)) {
      return res.status(400).json({
        error: "A valid room id and status are required.",
        allowedStatuses: [...VALID_ROOM_STATUSES],
      });
    }

    const existingRoom = await prisma.room.findUnique({ where: { id } });
    if (!existingRoom) {
      return res.status(400).json({ error: "Room not found." });
    }

    const room = await prisma.room.update({
      where: { id },
      data: { status },
    });
    return res.status(200).json(room);
  } catch (error) {
    console.error("PATCH /api/rooms/:id/status failed:", error);
    return res.status(500).json({ error: "Unable to update room status." });
  }
});

app.post("/api/bookings/:id/checkout", async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: "Booking id is required." });

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { room: true },
    });

    if (!booking) return res.status(400).json({ error: "Booking not found." });
    if (booking.status !== "ACTIVE") {
      return res.status(400).json({ error: "Only active bookings can be checked out." });
    }

    const stayEnd = new Date();
    const millisecondsPerDay = 86_400_000;
    const nights = Math.max(
      1,
      Math.ceil((stayEnd.getTime() - booking.checkInDate.getTime()) / millisecondsPerDay),
    );
    const finalAmount = nights * booking.room.price;

    const completedBooking = await prisma.$transaction(async (tx) => {
      const updatedBooking = await tx.booking.update({
        where: { id },
        data: {
          status: "COMPLETED",
          checkOutDate: stayEnd,
          totalAmount: finalAmount,
        },
        include: { room: true },
      });

      await tx.room.update({
        where: { id: booking.room_id },
        data: { status: "AVAILABLE" },
      });

      return updatedBooking;
    });

    return res.status(200).json({
      booking: completedBooking,
      finalCharges: { nights, roomRate: booking.room.price, totalAmount: finalAmount },
    });
  } catch (error) {
    console.error("POST /api/bookings/:id/checkout failed:", error);
    return res.status(500).json({ error: "Unable to complete checkout." });
  }
});

app.patch("/api/bookings/:id/extend", async (req, res) => {
  try {
    const { id } = req.params;
    const newCheckOutDate = parseDate(req.body.newCheckOutDate);

    if (!id || !newCheckOutDate) {
      return res.status(400).json({
        error: "Booking id and newCheckOutDate in YYYY-MM-DD format are required.",
      });
    }

    const existingBooking = await prisma.booking.findUnique({ where: { id } });
    if (!existingBooking) {
      return res.status(400).json({ error: "Booking not found." });
    }
    if (existingBooking.status !== "ACTIVE") {
      return res.status(400).json({ error: "Only active bookings can be extended." });
    }
    if (newCheckOutDate <= existingBooking.checkOutDate) {
      return res.status(400).json({
        error: "The new checkout date must be later than the current checkout date.",
      });
    }

    const booking = await prisma.booking.update({
      where: { id },
      data: { checkOutDate: newCheckOutDate },
      include: { room: true },
    });
    return res.status(200).json(booking);
  } catch (error) {
    console.error("PATCH /api/bookings/:id/extend failed:", error);
    return res.status(500).json({ error: "Unable to extend booking." });
  }
});

app.get("/api/reports/summary", async (req, res) => {
  try {
    const period = String(req.query.period ?? "daily").toLowerCase();
    if (!VALID_REPORT_PERIODS.has(period)) {
      return res.status(400).json({
        error: "period must be daily, weekly, or monthly.",
      });
    }

    const { start, end } = getReportRange(period);
    const [revenue, totalRooms, occupiedRooms, totalCheckIns, bookings] =
      await Promise.all([
        prisma.booking.aggregate({
          where: {
            status: "COMPLETED",
            checkOutDate: { gte: start, lte: end },
          },
          _sum: { totalAmount: true },
        }),
        prisma.room.count(),
        prisma.room.count({ where: { status: "OCCUPIED" } }),
        prisma.booking.count({
          where: { checkInDate: { gte: start, lte: end } },
        }),
        prisma.booking.findMany({
          where: {
            OR: [
              { checkInDate: { gte: start, lte: end } },
              { checkOutDate: { gte: start, lte: end } },
            ],
          },
          include: { room: true },
          orderBy: { checkInDate: "desc" },
        }),
      ]);

    const occupancyRate = totalRooms === 0 ? 0 : Number(((occupiedRooms / totalRooms) * 100).toFixed(2));

    return res.status(200).json({
      period,
      range: { start: start.toISOString(), end: end.toISOString() },
      metrics: {
        totalRevenue: revenue._sum.totalAmount ?? 0,
        occupancyRate,
        totalCheckIns,
      },
      bookings,
    });
  } catch (error) {
    console.error("GET /api/reports/summary failed:", error);
    return res.status(500).json({ error: "Unable to generate report summary." });
  }
});

app.use((_req, res) => {
  res.status(400).json({ error: "API route not found." });
});

const server = app.listen(PORT, () => {
  console.log(`HOTEL FRONT OFFICE API running at http://localhost:${PORT}`);
});

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
