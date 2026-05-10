const RoomBooking = require('../models/roomBookingModel');
const Restaurant = require("../models/restaurantModel");

const createRoomBooking = async ( req ,res ) =>{
    try{
        const {
            customerName,
            customerEmail,
            customerPhone,
            restaurantId,
            roomType,
            checkInDate,
            checkOutDate,
            numberofGuests,
            specialRequests,
            totalAmount
        } = req.body
        if(!customerName || !customerEmail || !customerPhone || !restaurantId || !roomType || !checkInDate || !checkOutDate || !numberofGuests){
            return res.status(400).json({message:"All required fields must be provided"});
        }
        const userId = req.user.id;
        const restaurant = await Restaurant.findById(restaurantId);
        if (!restaurant) {
            return res.status(404).json({message:"Restaurant not found"});
        }
        console.log('Creating room booking with data:', {
            userId,
            customerName,
            customerEmail,
            customerPhone,
            restaurantId,
            ownerId : restaurant.ownerId,
            roomType,
            checkInDate,
            checkOutDate,
            numberofGuests,
            specialRequests : specialRequests ||"",
            totalAmount
        });
        // Try creating with minimal fields first
        const roomBooking = await RoomBooking.create({
            userId,
            customerName,
            customerEmail,
            customerPhone,
            restaurantId,
            ownerId : restaurant.ownerId,
            roomType,
            checkInDate,
            checkOutDate,
            numberofGuests: Number(numberofGuests),
            specialRequests : specialRequests ||"",
            totalAmount: Number(totalAmount)
        });
        res.status(201).json({
            message:"Room booking created successfully",
            booking : roomBooking
        });
    }catch(error){
        console.error('CREATED ROOM BOOKING ERROR:',error);
        console.error('ERROR DETAILS:', error.name, error.message);
        if (error.errors) {
            console.error('VALIDATION ERRORS:', error.errors);
        }
        res.status(500).json({message:error.message});
    }
};

const getUserRoomBookings = async ( req,res) =>{
    try{
        const userId = req.user.id;
        const bookings = await RoomBooking.find({userId})
        .populate('restaurantId', 'restaurantName')
        .sort({createdAt : -1});
        res.status(200).json(bookings);
    }catch(error){
        console.error('GET USER ROOM BOOKING ERROR:',error);
        return res.status(500).json({message:error.message});
    }
};

const getOwnerRoomBookings = async ( req,res) =>{
    try{
        const ownerId = req.user.id;
        const bookings = await RoomBooking.find({ownerId})
        .populate('userId','name email')
        .populate('restaurantId','restaurantName')
        .sort({createdAt: -1});
        res.status(200).json(bookings);
    }catch(error){
        console.error("GET OWNER ROOM BOOKING ERROR:",error);
        return res.status(500).json({message:error.message});
    }
};

const approveRoomBooking = async(req,res)=>{
    try{
        const {bookingId} = req.params;
        const adminId = req.user.id;

        const booking = await RoomBooking.findById(bookingId);
        if(!booking){
            return res.status(404).json({message:"Room booking not found"});
        }
        booking.status = "approved";
        booking.approvedBy = adminId;
        booking.approvedAt = new Date();
        booking.rejectionReason = "";
        await booking.save();
        const updateRoomBooking = await RoomBooking.findById(bookingId)
        .populate('userId','name email')
        .populate('restaurantId','restaurantName')
        .populate('approvedBy','name email');
        res.status(200).json({
            message:"Room Booking approved Successfully",
            booking: updatedBooking
        });
    }catch(error){
        console.error("APPROVE ROOM BOOKING ERROR:",error);
        res.status(500).json({message:error.message});
    }
};

const rejectRoomBooking = async (req,res) =>{
    try{
        const {bookingId} = req.params;
        const {rejectionReason} = req.body;
        const adminId = req.user.id;
        if(!rejectionReason || !rejectionReason.trim()){
            return res.status(400).json({message:"Rejection reason is required"});
        }
        const booking = await RoomBooking.findById(bookingId)
        if(!booking){
            return res.status(404).json({message:"Room booking not found"});
        }
        if(booking.ownerId.toString() !== adminId.toString()){
            return res.status(403).json({message:'Not authorized to reject this roombooking'});
        }
        booking.status = "rejected";
        booking.approvedBy = null ;
        booking.approvedAt = null ;
        booking.rejectionReason = rejectionReason.trim();
        await booking.save();
        const updatedBooking = await RoomBooking.findById(bookingId)
        .populate('userId','name email')
        .populate('restaurantId','restaurantName');

        res.status(200).json({
            message:"Room booking rejected successfully",
            booking: updatedBooking
        });
    }catch(error){
        console.error("REJECT ROOM BOOKING ERROR:",error);
        res.status(500).json({message:error.message});
    }
};

const cancelRoomBooking = async (req,res) =>{
    try{
        const{bookingId} = req.params;
        const userId = req.user.id;
        const booking = await RoomBooking.findById(bookingId);
        if(!booking){
            return res.status(404).json({message:"Room booking not found"});
        }
        if(booking.userId.toString() !== userId.toString()){
            return res.status(403).json({message:"Not authorized to cancel this booking"});
        }
        if(booking.status === "cancelled" || booking.status === "rejected"){
            return res.status(400).json({message:"Cannot cancel the booking"});
        }
        booking.status = "cancelled";
        await booking.save();
        res.status(200).json({
            message:"Room booking cancelled successfully",
            booking
        });
    }catch(error){
        console.error("CANCEL ROOM BOOKING ERROR:",error);
        res.status(500).json({message:error.message});
    }
};

const getRoomBooking = async ( req,res) =>{
    try{
        const {bookingId} = req.params;
        const booking = await RoomBooking.findById(bookingId)
        .populate('userId','name email')
        .populate('restaurantId','restaurantName')
        .populate('ownerId','name email')
        .populate('approvedBy','name email');
        if(!booking){
            return res.status(404).json({message:"Room booking not found"});
        }
        const userId = req.user.id;
        if(booking.userId.toString() !== userId.toString() && booking.ownerId.toString() !== userId.toString()){
            return res.status(403).json({message:"Not authorized to view this booking"});
        }
        res.status(200).json(booking);
    }catch(error){
        console.error("GET ROOM BOOKING ERROR:",error);
        res.status(500).json({message:error.message});
    }
};
module.exports = {createRoomBooking,getUserRoomBookings,getOwnerRoomBookings,approveRoomBooking,rejectRoomBooking,cancelRoomBooking,getRoomBooking};