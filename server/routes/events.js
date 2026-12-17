const express = require("express");
const router = express.Router();
const {protect,admin} = require("../middlewares/authMiddleware.js");
const {getAllEvents,getEventById,createEvent,updateEvent,deleteEvent} = require("../controller/eventController.js");
//Get All Events
router.get("/",getAllEvents);

//get Element By Id
router.get("/:id",getEventById);

//create Event(admin only)
router.post("/",protect,admin,createEvent);

//Update Event(admin only)
router.put("/:id",protect,admin,updateEvent);

router.delete("/:id",protect,admin,deleteEvent);


module.exports = router;


