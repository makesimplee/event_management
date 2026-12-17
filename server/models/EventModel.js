const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        description: { type: String, required: true },
        date: { type: Date, required: true },
        location: { type: String, required: true }, 
        category: { type: String, required: true },
        totalSeats: { type: Number, required: true, min: 0 },
        availableSeats: { type: Number, required: true, min: 0 },
        ticketPrice: { type: Number, required: true, min: 0 },
        imageUrl: { type: String, default: "" }, 
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
             },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);


eventSchema.virtual("image").get(function () {
    return this.imageUrl;
});

const Event = mongoose.model("Event", eventSchema);
module.exports = Event;