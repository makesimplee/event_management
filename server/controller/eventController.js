const Event = require("../models/EventModel");

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const EDITABLE_FIELDS = [
    "title",
    "description",
    "date",
    "location",
    "category",
    "totalSeats",
    "ticketPrice",
    "imageUrl",
];


exports.getAllEvents = async (req, res) => {
    try {
        const filter = {};

        if (req.query.category) {
            filter.category = req.query.category;
        }
        if (req.query.ticketPrice) {
            filter.ticketPrice = req.query.ticketPrice;
        }
       
        if (req.query.search && req.query.search.trim()) {
            filter.title = { $regex: escapeRegex(req.query.search.trim()), $options: "i" };
        }

        const events = await Event.find(filter).sort({ date: 1 });
        res.json(events);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ------------ Create Event (admin only) ------------
exports.createEvent = async (req, res) => {
    try {
        const { title, description, date, location, category, totalSeats, ticketPrice } = req.body;
        const imageUrl = req.body.imageUrl || req.body.image || "";

        if (
            !title ||
            !description ||
            !date ||
            !location ||
            !category ||
            totalSeats == null ||
            ticketPrice == null
        ) {
            return res.status(400).json({
                message: "Please provide all required fields",
            });
        }

        const event = await Event.create({
            title,
            description,
            date,
            location,
            category,
            totalSeats,
            availableSeats: totalSeats,
            ticketPrice,
            imageUrl,
            createdBy: req.user._id, 
        });

        res.status(201).json({
            message: "Event created successfully",
            event,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ------------ Get Event By Id (public) ------------
exports.getEventById = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({ error: "Event not found" });
        }
        res.json(event);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ------------ Update Event (admin only) ------------
exports.updateEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({ error: "Event not found" });
        }

        const bookedSeats = event.totalSeats - event.availableSeats;

        const fields = ["title", "description", "date", "location", "category", "totalSeats", "ticketPrice", "imageUrl"];
        fields.forEach((field) => {
            if (req.body[field] !== undefined) event[field] = req.body[field];
        });

        // The admin form sends "image"; the database field is "imageUrl"
        if (req.body.image !== undefined && req.body.imageUrl === undefined) {
            event.imageUrl = req.body.image;
        }

        // Keep availableSeats in step with totalSeats
        if (req.body.totalSeats !== undefined) {
            if (event.totalSeats < bookedSeats) {
                return res.status(400).json({
                    error: `Total seats cannot be lower than the ${bookedSeats} seats already booked`,
                });
            }
            event.availableSeats = event.totalSeats - bookedSeats;
        }

        await event.save();
        res.json({ message: "Event updated successfully", event });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ------------ Delete Event (admin only) ------------
exports.deleteEvent = async (req, res) => {
    try {
        const event = await Event.findByIdAndDelete(req.params.id);
        if (!event) {
            return res.status(404).json({ error: "Event not found" });
        }

        const result = await Booking.deleteMany({ eventId: req.params.id });

        res.json({
            message: "Event Deleted Successfully",
            removedBookings: result.deletedCount,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};