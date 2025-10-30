import Hotel from "../models/Hotel.js";
import User from "../models/User.js";
import Room from "../models/Room.js";
import { sendHotelApprovalEmail } from "../services/emailServices.js";

export const registerHotel = async (req, res) => {
    try {
        const {name, address, contact, city, image, description} = req.body;
        const owner = req.user._id

        // Check if hotel with same name already exists for this owner
        const existingHotel = await Hotel.findOne({owner, name});
        if(existingHotel) {
            return res.json({success : false, message : "You already have a hotel with this name" });
        }

        const newHotel = await Hotel.create({
            name,
            address,
            contact,
            city,
            owner,
            image: image || "",
            description: description || "A beautiful hotel offering comfortable stays with modern amenities.",
            status: "pending" // Hotel needs admin approval
        });

        // Update user role to hotelOwner if not already
        await User.findByIdAndUpdate(owner, {
            role: "hotelOwner"
        });

        res.json({
            success: true, 
            message: "Hotel registered successfully! Your hotel is now pending admin approval. You will be notified once it's approved.", 
            hotel: {
                ...newHotel.toObject(),
                statusMessage: "Pending admin approval"
            }
        });

    } catch (error) {
        res.json({success : false, message : error.message})
    }
}

// Get all hotels for a specific owner or admin
export const getOwnerHotels = async (req, res) => {
    try {
        const userId = req.user._id;
        const userRole = req.user.role;

        let filter = {};
        if (userRole !== 'admin') {
            // Hotel owner sees their own hotels
            filter.owner = userId;
        }
        // Admin can see all hotels, no owner filter

        const hotels = await Hotel.find(filter).sort({createdAt: -1});

        res.json({
            success: true,
            hotels,
            message: `Found ${hotels.length} hotel(s)`
        });

    } catch (error) {
        res.json({success: false, message: error.message});
    }
}

// Update a hotel
export const updateHotel = async (req, res) => {
    try {
        const { hotelId } = req.params;
        const { name, address, contact, city, image, description } = req.body;
        const owner = req.user._id;
        const userRole = req.user.role;

        // Check if hotel belongs to the owner or user is admin
        const hotel = await Hotel.findById(hotelId);
        if (!hotel || (userRole !== 'admin' && hotel.owner.toString() !== owner)) {
            return res.json({success: false, message: "Hotel not found or unauthorized"});
        }

        // Check if name conflicts with another hotel by the same owner (only if name is being updated)
        if (name) {
            const existingHotel = await Hotel.findOne({
                owner,
                name,
                _id: { $ne: hotelId }
            });
            if (existingHotel) {
                return res.json({success: false, message: "You already have another hotel with this name"});
            }
        }

        // Build update object with only provided fields
        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (address !== undefined) updateData.address = address;
        if (contact !== undefined) updateData.contact = contact;
        if (city !== undefined) updateData.city = city;
        if (image !== undefined) updateData.image = image;
        if (description !== undefined) updateData.description = description;

        const updatedHotel = await Hotel.findByIdAndUpdate(
            hotelId,
            updateData,
            { new: true }
        );

        res.json({success: true, message: "Hotel updated successfully", hotel: updatedHotel});

    } catch (error) {
        res.json({success: false, message: error.message});
    }
}

// Delete a hotel
export const deleteHotel = async (req, res) => {
    try {
        const { hotelId } = req.params;
        const owner = req.user._id;
        const userRole = req.user.role;

        // Check if hotel belongs to the owner or user is admin
        const hotel = await Hotel.findById(hotelId);
        if (!hotel || (userRole !== 'admin' && hotel.owner.toString() !== owner)) {
            return res.json({success: false, message: "Hotel not found or unauthorized"});
        }

        // Delete all rooms associated with this hotel
        await Room.deleteMany({ hotel: hotelId });

        await Hotel.findByIdAndDelete(hotelId);

        res.json({success: true, message: "Hotel deleted successfully"});

    } catch (error) {
        res.json({success: false, message: error.message});
    }
}

// Admin Functions

// Get all hotels pending approval (Admin only)
export const getPendingHotels = async (req, res) => {
    try {
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.json({success: false, message: "Unauthorized. Admin access required."});
        }

        const pendingHotels = await Hotel.find({ status: 'pending' })
            .populate('owner', 'firstName lastName username email image')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            hotels: pendingHotels,
            message: `Found ${pendingHotels.length} pending hotel(s)`
        });

    } catch (error) {
        res.json({success: false, message: error.message});
    }
}

// Get all hotels with any status (Admin only)
export const getAllHotelsAdmin = async (req, res) => {
    try {
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.json({success: false, message: "Unauthorized. Admin access required."});
        }

        const { status } = req.query; // Optional filter by status
        const filter = status ? { status } : {};

        const hotels = await Hotel.find(filter)
            .populate('owner', 'firstName lastName username email image')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            hotels: hotels,
            message: `Found ${hotels.length} hotel(s)`
        });

    } catch (error) {
        res.json({success: false, message: error.message});
    }
}

// Approve a hotel (Admin only)
export const approveHotel = async (req, res) => {
    try {
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.json({success: false, message: "Unauthorized. Admin access required."});
        }

        const { hotelId } = req.params;
        const { adminNotes } = req.body;

        const hotel = await Hotel.findByIdAndUpdate(
            hotelId,
            {
                status: 'approved',
                adminNotes: adminNotes || '',
                approvedAt: new Date(),
                approvedBy: req.user._id
            },
            { new: true }
        ).populate('owner', 'firstName lastName username email image');

        if (!hotel) {
            return res.json({success: false, message: "Hotel not found"});
        }

        // Get admin details
        const admin = await User.findById(req.user._id);

        // Send approval email to both owner and admin
        try {
            await sendHotelApprovalEmail(
                hotel.owner.email,
                hotel.owner.username,
                admin.email,
                admin.username,
                {
                    name: hotel.name,
                    city: hotel.city,
                    address: hotel.address,
                    contact: hotel.contact,
                    image: hotel.image,
                    adminNotes: hotel.adminNotes
                },
                true // isApproved = true
            );
        } catch (emailError) {
            console.error('Error sending approval emails:', emailError);
            // Don't fail the approval if email fails
        }

        res.json({success: true, message: "Hotel approved successfully and notification emails sent", hotel});

    } catch (error) {
        res.json({success: false, message: error.message});
    }
}

// Reject a hotel (Admin only)
export const rejectHotel = async (req, res) => {
    try {
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.json({success: false, message: "Unauthorized. Admin access required."});
        }

        const { hotelId } = req.params;
        const { adminNotes } = req.body;

        const hotel = await Hotel.findByIdAndUpdate(
            hotelId,
            {
                status: 'rejected',
                adminNotes: adminNotes || 'Hotel registration rejected',
                approvedBy: req.user._id
            },
            { new: true }
        ).populate('owner', 'firstName lastName username email image');

        if (!hotel) {
            return res.json({success: false, message: "Hotel not found"});
        }

        // Get admin details
        const admin = await User.findById(req.user._id);

        // Send rejection email to both owner and admin
        try {
            await sendHotelApprovalEmail(
                hotel.owner.email,
                hotel.owner.username,
                admin.email,
                admin.username,
                {
                    name: hotel.name,
                    city: hotel.city,
                    address: hotel.address,
                    contact: hotel.contact,
                    image: hotel.image,
                    adminNotes: hotel.adminNotes
                },
                false // isApproved = false
            );
        } catch (emailError) {
            console.error('Error sending rejection emails:', emailError);
            // Don't fail the rejection if email fails
        }

        res.json({success: true, message: "Hotel rejected and notification emails sent", hotel});

    } catch (error) {
        res.json({success: false, message: error.message});
    }
}

// Get all approved hotels (Public endpoint)
export const getApprovedHotels = async (req, res) => {
    try {
        const hotels = await Hotel.find({ status: 'approved' })
            .populate('owner', 'firstName lastName username email image')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            hotels: hotels,
            message: `Found ${hotels.length} approved hotel(s)`
        });

    } catch (error) {
        res.json({success: false, message: error.message});
    }
}

// Get featured hotels (hotels with rooms)
export const getFeaturedHotels = async (req, res) => {
    try {
        const hotels = await Hotel.aggregate([
            { $match: { status: 'approved' } },
            {
                $lookup: {
                    from: 'rooms',
                    localField: '_id',
                    foreignField: 'hotel',
                    as: 'rooms'
                }
            },
            {
                $match: { 'rooms.0': { $exists: true } }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: 'owner',
                    foreignField: '_id',
                    as: 'owner'
                }
            },
            { $unwind: '$owner' },
            { $sort: { createdAt: -1 } },
        {
            $project: {
                name: 1,
                address: 1,
                contact: 1,
                city: 1,
                image: 1,
                description: 1,
                status: 1,
                isBestSeller: 1,
                owner: { username: '$owner.username', email: '$owner.email' },
                createdAt: 1,
                rooms: {
                    $map: {
                        input: '$rooms',
                        as: 'room',
                        in: {
                            _id: '$$room._id',
                            roomType: '$$room.roomType',
                            pricePerNight: '$$room.pricePerNight',
                            images: '$$room.images',
                            isAvailable: '$$room.isAvailable'
                        }
                    }
                }
            }
        }
        ]);

        res.json({
            success: true,
            hotels: hotels,
            message: `Found ${hotels.length} featured hotel(s)`
        });

    } catch (error) {
        res.json({success: false, message: error.message});
    }
}

// Get recommended hotels (Public endpoint)
export const getRecommendedHotels = async (req, res) => {
    try {
        const hotels = await Hotel.find({ status: 'approved', isRecommended: true })
            .populate('owner', 'firstName lastName username email image')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            hotels: hotels,
            message: `Found ${hotels.length} recommended hotel(s)`
        });

    } catch (error) {
        res.json({success: false, message: error.message});
    }
}

// Get hotel by ID (Public endpoint)
export const getHotelById = async (req, res) => {
    try {
        const { hotelId } = req.params;

        const hotel = await Hotel.findById(hotelId)
            .populate('owner', 'firstName lastName username email image');

        if (!hotel) {
            return res.json({success: false, message: "Hotel not found"});
        }

        // Get rooms for this hotel
        const rooms = await Room.find({ hotel: hotelId }).sort({ pricePerNight: 1 });

        res.json({
            success: true,
            hotel: hotel,
            rooms: rooms,
            message: "Hotel details retrieved successfully"
        });

    } catch (error) {
        res.json({success: false, message: error.message});
    }
}



// Create test hotel and rooms for development (Admin only)
export const createTestData = async (req, res) => {
    try {
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.json({success: false, message: "Unauthorized. Admin access required."});
        }

        const ownerId = req.body.ownerId || req.user._id;

        // Create test hotel
        const testHotel = await Hotel.create({
            name: "Test Hotel " + Date.now(),
            address: "123 Test Street, Test City",
            contact: "+1234567890",
            city: "Test City",
            owner: ownerId,
            image: "https://via.placeholder.com/400x300?text=Test+Hotel",
            description: "A beautiful test hotel offering comfortable stays with modern amenities.",
            status: 'approved', // Auto-approve for testing
            isRecommended: true // Mark as recommended for testing
        });

        // Create test rooms
        const testRooms = [
            {
                hotel: testHotel._id,
                roomType: "Deluxe Room",
                pricePerNight: 150,
                amenities: ["WiFi", "AC", "TV", "Mini Bar"],
                images: ["https://via.placeholder.com/400x300?text=Room+1"],
                isAvailable: true
            },
            {
                hotel: testHotel._id,
                roomType: "Suite",
                pricePerNight: 300,
                amenities: ["WiFi", "AC", "TV", "Mini Bar", "Balcony", "Jacuzzi"],
                images: ["https://via.placeholder.com/400x300?text=Room+2"],
                isAvailable: true
            },
            {
                hotel: testHotel._id,
                roomType: "Standard Room",
                pricePerNight: 100,
                amenities: ["WiFi", "AC", "TV"],
                images: ["https://via.placeholder.com/400x300?text=Room+3"],
                isAvailable: true
            }
        ];

        await Room.insertMany(testRooms);

        res.json({
            success: true,
            message: "Test hotel and rooms created successfully",
            hotel: testHotel,
            roomsCount: testRooms.length
        });

    } catch (error) {
        res.json({success: false, message: error.message});
    }
}



