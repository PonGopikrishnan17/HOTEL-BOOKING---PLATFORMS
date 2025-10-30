import React, { useEffect, useState } from 'react'
import Title from '../../components/Title'
import { assets } from '../../assets/assets'
import { useAppContext } from '../../context/AppContext'

const ManageHotels = () => {
    const { axios, getToken, user, toast, setShowHotelReg } = useAppContext()
    const [hotels, setHotels] = useState([])
    const [loading, setLoading] = useState(true)
    const [editingHotel, setEditingHotel] = useState(null)
    const [editForm, setEditForm] = useState({
        name: '',
        address: '',
        contact: '',
        city: ''
    })

    // Fetch all hotels for the owner
    const fetchHotels = async () => {
        try {
            setLoading(true)
            const { data } = await axios.get('/api/hotels/owner', { 
                headers: { Authorization: `Bearer ${await getToken()}` } 
            })
            if (data.success) {
                setHotels(data.hotels)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setLoading(false)
        }
    }

    // Update hotel
    const updateHotel = async (hotelId) => {
        try {
            const { data } = await axios.put(`/api/hotels/${hotelId}`, editForm, {
                headers: { Authorization: `Bearer ${await getToken()}` }
            })
            if (data.success) {
                toast.success(data.message)
                setEditingHotel(null)
                fetchHotels() // Refresh the list
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    // Delete hotel
    const deleteHotel = async (hotelId, hotelName) => {
        if (!confirm(`Are you sure you want to delete "${hotelName}"? This action cannot be undone.`)) {
            return
        }

        try {
            const { data } = await axios.delete(`/api/hotels/${hotelId}`, {
                headers: { Authorization: `Bearer ${await getToken()}` }
            })
            if (data.success) {
                toast.success(data.message)
                fetchHotels() // Refresh the list
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    // Start editing
    const startEditing = (hotel) => {
        setEditingHotel(hotel._id)
        setEditForm({
            name: hotel.name,
            address: hotel.address,
            contact: hotel.contact,
            city: hotel.city
        })
    }

    // Cancel editing
    const cancelEditing = () => {
        setEditingHotel(null)
        setEditForm({ name: '', address: '', contact: '', city: '' })
    }

    useEffect(() => {
        if (user) {
            fetchHotels()
        }
    }, [user])

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading hotels...</p>
                </div>
            </div>
        )
    }

    return (
        <div>
            <Title 
                align='left' 
                font='outfit' 
                title='Manage Hotels' 
                subTitle='View, edit, and manage all your registered hotels. You can add multiple hotels and manage them separately.'
            />

            {/* Add New Hotel Button */}
            <div className="flex justify-between items-center my-8">
                <p className='text-gray-500'>Your Hotels ({hotels.length})</p>
                <button 
                    onClick={() => setShowHotelReg(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                    <img src={assets.addIcon} alt="add" className="h-4 w-4 filter invert" />
                    Add New Hotel
                </button>
            </div>

            {/* Hotels List */}
            {hotels.length === 0 ? (
                <div className="text-center py-12">
                    <img src={assets.uploadArea} alt="no hotels" className="h-24 w-24 mx-auto mb-4 opacity-50" />
                    <p className="text-gray-500 text-lg mb-4">No hotels registered yet</p>
                    <button 
                        onClick={() => setShowHotelReg(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
                    >
                        Register Your First Hotel
                    </button>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {hotels.map((hotel, index) => (
                        <div key={hotel._id} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                            {editingHotel === hotel._id ? (
                                // Edit Mode
                                <div className="space-y-4">
                                    <input
                                        type="text"
                                        value={editForm.name}
                                        onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Hotel Name"
                                        required
                                    />
                                    <input
                                        type="text"
                                        value={editForm.address}
                                        onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Address"
                                        required
                                    />
                                    <input
                                        type="text"
                                        value={editForm.contact}
                                        onChange={(e) => setEditForm({...editForm, contact: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Contact"
                                        required
                                    />
                                    <input
                                        type="text"
                                        value={editForm.city}
                                        onChange={(e) => setEditForm({...editForm, city: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="City"
                                        required
                                    />
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => updateHotel(hotel._id)}
                                            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors"
                                        >
                                            Save
                                        </button>
                                        <button
                                            onClick={cancelEditing}
                                            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-lg transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                // View Mode
                                <>
                                    <div className="mb-4">
                                        <h3 className="text-xl font-semibold text-gray-800 mb-2">{hotel.name}</h3>
                                        <div className="space-y-2 text-sm text-gray-600">
                                            <div className="flex items-center gap-2">
                                                <img src={assets.locationIcon} alt="location" className="h-4 w-4" />
                                                <span>{hotel.address}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium">📞</span>
                                                <span>{hotel.contact}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium">🏙️</span>
                                                <span>{hotel.city}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium">📅</span>
                                                <span>Registered: {new Date(hotel.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <div className="flex items-center gap-2 mt-2">
                                                <span className="font-medium">Status:</span>
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                    hotel.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                    hotel.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                    'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {hotel.status === 'pending' ? 'Pending Approval' :
                                                     hotel.status === 'approved' ? 'Approved' : 'Rejected'}
                                                </span>
                                            </div>
                                            {hotel.adminNotes && (
                                                <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                                                    <span className="font-medium">Admin Notes:</span>
                                                    <p className="text-gray-600 mt-1">{hotel.adminNotes}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="flex gap-2 pt-4 border-t">
                                        <button
                                            onClick={() => startEditing(hotel)}
                                            disabled={hotel.status === 'approved'}
                                            className={`flex-1 py-2 px-4 rounded-lg transition-colors text-sm ${
                                                hotel.status === 'approved' 
                                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                                                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                                            }`}
                                            title={hotel.status === 'approved' ? 'Cannot edit approved hotels' : 'Edit hotel details'}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => deleteHotel(hotel._id, hotel.name)}
                                            disabled={hotel.status === 'approved'}
                                            className={`flex-1 py-2 px-4 rounded-lg transition-colors text-sm ${
                                                hotel.status === 'approved' 
                                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                                                    : 'bg-red-600 hover:bg-red-700 text-white'
                                            }`}
                                            title={hotel.status === 'approved' ? 'Cannot delete approved hotels' : 'Delete hotel'}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default ManageHotels