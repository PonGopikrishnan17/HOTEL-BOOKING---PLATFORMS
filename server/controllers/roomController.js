import Hotel from "../models/Hotel.js"
import { v2 as cloudinary } from "cloudinary"
import Room from "../models/Room.js";

export const createRoom = async (req, res) => {
try{
    const {hotelId, roomType, pricePerNight, amenities} = req.body;

    // Add error handling for req.auth()
    let userId;
    try {
        const authResult = req.auth();
        userId = authResult?.userId;
    } catch (authError) {
        console.error('Clerk auth error in createRoom:', authError);
        return res.status(401).json({
            success: false,
            message: "Authentication service unavailable. Please try logging in again."
        });
    }

    if (!userId) {
        return res.status(401).json({
            success: false,
            message: "Not authenticated. Please log in to continue."
        });
    }

    // Find the specific hotel and verify ownership
    const hotel = await Hotel.findOne({_id: hotelId, owner : userId});

    if(!hotel)
        return res.json({success : false, message : "Hotel not found or unauthorized"});

    // Check if hotel is approved before allowing room creation
    if(hotel.status !== 'approved') {
        return res.status(403).json({
            success: false,
            message: "Hotel is Pending. You cannot add rooms until approval."
        });
    }

    // upload images to cloudinary
    const uploadImages = req.files.map(async (file) => {
    const response = await cloudinary.uploader.upload(file.path);
    return response.secure_url;

    })
    // Wait for all uploads to complete
    const images = await Promise.all(uploadImages)

    const newRoom = await Room.create({
        hotel: hotel._id,
        roomType,
        pricePerNight: +pricePerNight,
        amenities: JSON.parse(amenities),
        images,
    })

    // Update hotel's image if not set
    if (!hotel.image && images.length > 0) {
        hotel.image = images[0];
        await hotel.save();
    }

    res.json({success : true, message : "Room Created Succesfully"})

}catch (error) {
    console.error('Error in createRoom:', error);
    res.status(500).json({success : false, message : error.message})

}
}



//API to get all rooms (only from approved hotels)
export const getRooms = async (req, res) => {
    try{
        const rooms = await Room.find({isAvailable: true}).populate({
            path: 'hotel',
            match: { status: 'approved' }, // Only show rooms from approved hotels
            populate:{
                path: 'owner',
                select: 'image'
            }
        }).sort({createdAt: -1 })
        
        // Filter out rooms with null hotel (hotels that are not approved)
        const filteredRooms = rooms.filter(room => room.hotel !== null);
        
        res.json({success: true, rooms: filteredRooms});
    }catch(error){
        res.json({success: false,message: error.message});

    }
    
}


//API to get all rooms for a specific hotel
export const getOwnerRooms = async (req, res) => {
     try {
        // Add error handling for req.auth()
        let userId;
        try {
            const authResult = req.auth();
            userId = authResult?.userId;
        } catch (authError) {
            console.error('Clerk auth error in getOwnerRooms:', authError);
            return res.status(401).json({
                success: false,
                message: "Authentication service unavailable. Please try logging in again."
            });
        }

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Not authenticated. Please log in to continue."
            });
        }

        // Find the hotel owned by the user
        const hotelData = await Hotel.findOne({owner: userId});

        if (!hotelData) {
            // User doesn't have any hotels registered yet
            return res.json({
                success: true,
                rooms: [],
                message: "No hotels found. Please register a hotel first."
            });
        }

        // Only allow listing rooms if hotel is approved
        if (hotelData.status === 'pending') {
            return res.json({
                success: false,
                message: "Hotel is Pending. You cannot list rooms until approval.",
                rooms: []
            });
        }

        // Find rooms for the user's hotel
        const rooms = await Room.find({hotel: hotelData._id.toString()}).populate("hotel");

        res.json({
            success: true,
            rooms: rooms,
            hotel: hotelData
        });

    } catch (error) {
        console.error('Error in getOwnerRooms:', error);
        res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch rooms"
        });
    }
}


//API to toogle availability of a room
export const toggleRoomAvailability = async (req, res) => {
    try {
        const { roomId } = req.body;
        const roomData = await Room.findById(roomId)
        roomData.isAvailable =! roomData.isAvailable;
        await roomData.save();
        res.json({success: true,message: "Room Availability Updated "});

    } catch (error) {
        res.json({success: false,message: error.message});
    }

}

//API to update a room
export const updateRoom = async (req, res) => {
    try {
        const { roomId } = req.params;
        const { roomType, pricePerNight, amenities } = req.body;

        // Add error handling for req.auth()
        let userId;
        try {
            const authResult = req.auth();
            userId = authResult?.userId;
        } catch (authError) {
            console.error('Clerk auth error in updateRoom:', authError);
            return res.status(401).json({
                success: false,
                message: "Authentication service unavailable. Please try logging in again."
            });
        }

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Not authenticated. Please log in to continue."
            });
        }

        // Find the room and verify ownership through hotel
        const room = await Room.findById(roomId).populate('hotel');
        if (!room) {
            return res.status(404).json({ success: false, message: "Room not found" });
        }

        if (room.hotel.owner.toString() !== userId && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: "Unauthorized to update this room" });
        }

        // Update room
        const updatedRoom = await Room.findByIdAndUpdate(
            roomId,
            {
                roomType: roomType || room.roomType,
                pricePerNight: pricePerNight ? +pricePerNight : room.pricePerNight,
                amenities: amenities ? JSON.parse(amenities) : room.amenities
            },
            { new: true }
        );

        res.json({ success: true, message: "Room updated successfully", room: updatedRoom });

    } catch (error) {
        console.error('Error in updateRoom:', error);
        res.status(500).json({ success: false, message: error.message });
    }
}

//API to delete a room
export const deleteRoom = async (req, res) => {
    try {
        const { roomId } = req.params;

        // Add error handling for req.auth()
        let userId;
        try {
            const authResult = req.auth();
            userId = authResult?.userId;
        } catch (authError) {
            console.error('Clerk auth error in deleteRoom:', authError);
            return res.status(401).json({
                success: false,
                message: "Authentication service unavailable. Please try logging in again."
            });
        }

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Not authenticated. Please log in to continue."
            });
        }

        // Find the room and verify ownership through hotel
        const room = await Room.findById(roomId).populate('hotel');
        if (!room) {
            return res.status(404).json({ success: false, message: "Room not found" });
        }

        if (room.hotel.owner.toString() !== userId && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: "Unauthorized to delete this room" });
        }

        // Delete room
        await Room.findByIdAndDelete(roomId);

        res.json({ success: true, message: "Room deleted successfully" });

    } catch (error) {
        console.error('Error in deleteRoom:', error);
        res.status(500).json({ success: false, message: error.message });
    }
}
