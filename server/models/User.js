import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    _id: {
        type: String,
        required: true
    },
    email: {
        type: String,
        default: '',
        unique: true
    },
    username: {
        type: String,
        required: true
    },
    firstName: {
        type: String,
        default: ''
    },
    lastName: {
        type: String,
        default: ''
    },
    image: {
        type: String,
        default: ""
    },
    role: {
        type: String,
        enum: ['user', 'hotelOwner', 'admin'],
        default: 'user'
    },
    accountType: {
        type: String,
        enum: ['STATIC_ADMIN', 'OWNER', 'USER'],
        default: 'USER'
    },
    recentSearchCities: [{
        type: String
    }]
}, {
    timestamps: true
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

export default User;
