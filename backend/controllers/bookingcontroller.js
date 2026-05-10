const Booking = require("../models/bookingModel")

const addBooking = async (req,res) => {
    try{
        const {customerName,guests,date,time,status}=req.body;
        const ownerId = req.user.id;
        if( !customerName || !guests || !date || !time|| !status){
            return res.status(400).json({message:"All fields are required"});
        }
    const booking = await Booking.create({
        ownerId,
        customerName,
        guests,
        date,
        time,
        status: status || "Pending"
    });
    res.status(201).json(booking);
}catch(error){
    return res.status(500).json({message:error.message});
}
};

const getBookings = async (req ,res) =>{
    try {
        const ownerId = req.user.id;
        const bookings = await Booking.find({ownerId}).sort({createdAt:-1});
        res.status(200).json(bookings);
    } catch (error) {
        return res.status(500).json({message:error.message});

    }
};

const addUserBooking = async ( req ,res ) =>{
    try{
        const{
            restaurantId,
            ownerId,
            customerName,
            guests,
            date,
            time,
            orderedItems,
            totalAmount
         } = req.body;
        const userId = req.user ? req.user.id : null;
        
        if(!restaurantId||!ownerId||!customerName||!guests||! date|| !time ){
            return res.status(400).json({message:"all fields are required"});
        }
        
        // Handle orderedItems - convert to proper format if needed
        let formattedOrderedItems = [];
        if (orderedItems && Array.isArray(orderedItems)) {
            formattedOrderedItems = orderedItems.map(item => ({
                menuItemId: item.menuItemId || item._id,
                name: item.name,
                price: item.price,
                quantity: item.quantity
            }));
        }
        
        const booking = await Booking.create({
            restaurantId,
            ownerId,
            userId,
            customerName,
            guests,
            date,
            time,
            orderedItems: formattedOrderedItems,
            totalAmount: totalAmount || 0,
            status: "Pending"
        });
        
        res.status(201).json(booking);
    }catch(error) {
        res.status(500).json({message: error.message});
    }
};

const getUserBooking = async ( req ,res ) =>{
    try{
        const userId = req.user.id;
        const bookings = await Booking.find({userId}).sort({createdAt: -1});
        res.status(200).json(bookings)
    }catch(error)
    {
        res.status(500).json({message : error.message});
    }
};

const updateBookingStatus = async ( req , res ) =>{
    try {
        const ownerId = req.user.id;
        const { id } = req.params;
        const { status } = req.body;
        const booking = await Booking.findOneAndUpdate(
            {_id : id,ownerId},
            { status },
            { new : true }
        );
        if(!booking){
            return res.status(404).json ({message:"Booking not found "})
        }
        res.status(200).json(booking);
    }catch(error){
        res.status(500).json({message : error.message});
    }
};

const updateFoodStatus = async ( req ,res ) =>{
    try {
        const ownerId = req.user.id;
        const { id } = req.params;
        const { foodStatus } = req.body;

        const booking = await Booking.findOneAndUpdate(
            { _id : id,ownerId},
            { foodStatus },
            { new : true }
        );
        if(!booking){
            return res.status(404).json({message : "Booking not found"});
        }
        res.status(200).json(booking);
    }catch(error){
        res.status(500).json({message : error.message});
    }
};

const cancelBooking = async ( req , res ) =>{
    try {
        const bookingId = req.params.id;
        const booking = await Booking.findById(bookingId);
        if(!booking){
            return res.status(404).json({message:"Booking not found"});
        }
        booking.status = "Cancelled";
        await booking.save();
        res.status(200).json(booking);
    }catch(error){
        return res.status(500).json({message:error.message});
    }
};

module.exports = {addBooking, getBookings, addUserBooking, cancelBooking, updateBookingStatus, updateFoodStatus, getUserBooking}