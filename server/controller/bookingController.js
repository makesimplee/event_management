const Booking = require("../models/bookingModel");
const OTP = require("../models/OTP.js");
const Event = require("../models/EventModel.js");
const { sendOTPEmail } = require("../utils/Email.js");

const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// 1. SEND BOOKING OTP
exports.sendBookingOTP = async (req, res) => {
    try {
        const otp = generateOTP();
        console.log(`Booking OTP for ${req.user.email}: ${otp}`); // for testing; remove in production

        await OTP.deleteMany({ email: req.user.email, action: "event_booking" });
        await OTP.create({ email: req.user.email, otp, action: "event_booking" });

        try {
            await sendOTPEmail(req.user.email, otp, "event_booking");
        } catch (err) {
            console.error("Booking OTP email failed:", err.message);
        }

        res.status(200).json({ message: "OTP sent to your email" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 2. BOOK EVENT
exports.bookEvent = async (req, res) => {
    try {
        const { eventId, otp } = req.body;

        const otpRecord = await OTP.findOne({
            email: req.user.email,
            otp,
            action: "event_booking",
        });

        if (!otpRecord) {
            return res.status(400).json({ error: "Invalid or expired OTP" });
        }

        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ error: "Event not found" });
        }

        if (event.availableSeats <= 0) {
            return res.status(400).json({ error: "No seats available" });
        }

        const existingBooking = await Booking.findOne({
            userId: req.user._id,
            eventId,
            status: { $ne: "cancelled" },
        });

        if (existingBooking) {
            return res.status(400).json({ error: "You have already booked this event" });
        }

        const booking = await Booking.create({
            userId: req.user._id,
            eventId,
            status: "pending",
            paymentStatus: "non_paid",
            amount: event.ticketPrice,
        });

        await OTP.deleteMany({ email: req.user.email, action: "event_booking" });

        res.status(201).json({
            message: "Booking created. Please proceed to payment.",
            booking,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.confirmBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ error: "Booking not found" });
        }
        if (booking.status === "confirmed") {
            return res.status(400).json({ error: "Booking is already confirmed" });
        }
        if (booking.status === "cancelled") {
            return res.status(400).json({ error: "Booking is cancelled" });
        }

        // Take one seat atomically, so the last seat can never be sold twice
        const event = await Event.findOneAndUpdate(
            { _id: booking.eventId, availableSeats: { $gt: 0 } },
            { $inc: { availableSeats: -1 } },
            { new: true }
        );

        if (!event) {
            return res.status(400).json({ error: "No seats available (or event not found)" });
        }

        const requested = req.body && req.body.paymentStatus;
        booking.status = "confirmed";
        booking.paymentStatus = booking.amount === 0 || requested === "paid" ? "paid" : "non_paid";
        await booking.save();

        try {
            const user = await User.findById(booking.userId);
            if (user) await sendBookingEmail(user.email, event, booking);
        } catch (err) {
            console.error("Booking confirmation email failed:", err.message);
        }

        res.status(200).json({ message: "Booking confirmed successfully", booking });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 4. GET MY BOOKINGS
exports.getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ userId: req.user._id })
            .populate("eventId")
            .sort({ createdAt: -1 });

        // hide bookings whose event no longer exists
        res.status(200).json(bookings.filter((b) => b.eventId));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 5. CANCEL BOOKING
exports.cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ error: "Booking not found" });
        }

        if (booking.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: "Unauthorized" });
        }

        if (booking.status === "cancelled") {
            return res.status(400).json({ error: "Booking already cancelled" });
        }

        // Give the seat back only if it had been taken (confirmed)
        if (booking.status === "confirmed") {
            const event = await Event.findById(booking.eventId);
            if (event) {
                event.availableSeats += 1; 
                await event.save();
            }
        }

        booking.status = "cancelled";
        await booking.save();

        res.status(200).json({ message: "Booking cancelled successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 6. GET ALL BOOKINGS (admin only)
exports.getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate("userId", "name email")
            .populate("eventId")
            .sort({ createdAt: -1 });

        res.status(200).json(bookings.filter((b) => b.eventId && b.userId));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};