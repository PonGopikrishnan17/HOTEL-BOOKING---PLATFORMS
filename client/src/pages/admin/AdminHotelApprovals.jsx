import React, { useEffect, useState } from 'react'
import { useAppContext } from '../../context/AppContext'

const AdminHotelApprovals = () => {
    const { axios, getToken, user, toast } = useAppContext()
    const [hotels, setHotels] = useState([])
    const [allHotels, setAllHotels] = useState([]) // Store all hotels for stats calculation
    const [loading, setLoading] = useState(true)
    const [statsLoading, setStatsLoading] = useState(true)
    const [filter, setFilter] = useState('pending') // pending, approved, rejected, all
    const [selectedHotel, setSelectedHotel] = useState(null)
    const [adminNotes, setAdminNotes] = useState('')
    const [actionLoading, setActionLoading] = useState(false)
    const [updatingRecommended, setUpdatingRecommended] = useState(false)
    const [stats, setStats] = useState({
        pending: 0,
        approved: 0,
        rejected: 0,
        total: 0
    })

    // Fetch all hotels for stats calculation
    const fetchAllHotelsForStats = async () => {
        try {
            setStatsLoading(true)
            const { data } = await axios.get('/api/hotels/admin/all', { 
                headers: { Authorization: `Bearer ${await getToken()}` } 
            })
            
            if (data.success) {
                setAllHotels(data.hotels)
                // Calculate stats
                const newStats = {
                    pending: data.hotels.filter(h => h.status === 'pending').length,
                    approved: data.hotels.filter(h => h.status === 'approved').length,
                    rejected: data.hotels.filter(h => h.status === 'rejected').length,
                    total: data.hotels.length
                }
                setStats(newStats)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to fetch hotel stats')
        } finally {
            setStatsLoading(false)
        }
    }

    // Fetch hotels based on filter
    const fetchHotels = async () => {
        try {
            setLoading(true)
            const endpoint = filter === 'pending' 
                ? '/api/hotels/admin/pending' 
                : `/api/hotels/admin/all${filter !== 'all' ? `?status=${filter}` : ''}`;
            
            const { data } = await axios.get(endpoint, { 
                headers: { Authorization: `Bearer ${await getToken()}` } 
            })
            
            if (data.success) {
                setHotels(data.hotels)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to fetch hotels')
        } finally {
            setLoading(false)
        }
    }

    // Approve hotel
    const approveHotel = async (hotelId) => {
        try {
            setActionLoading(true)
            const { data } = await axios.put(`/api/hotels/admin/${hotelId}/approve`, {
                adminNotes
            }, {
                headers: { Authorization: `Bearer ${await getToken()}` }
            })
            
            if (data.success) {
                toast.success(data.message)
                setSelectedHotel(null)
                setAdminNotes('')
                fetchAllHotelsForStats() // Refresh stats
                fetchHotels() // Refresh the list
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to approve hotel')
        } finally {
            setActionLoading(false)
        }
    }

    // Reject hotel
    const rejectHotel = async (hotelId) => {
        if (!adminNotes.trim()) {
            toast.error('Please provide a reason for rejection')
            return
        }

        try {
            setActionLoading(true)
            const { data } = await axios.put(`/api/hotels/admin/${hotelId}/reject`, {
                adminNotes
            }, {
                headers: { Authorization: `Bearer ${await getToken()}` }
            })

            if (data.success) {
                toast.success(data.message)
                setSelectedHotel(null)
                setAdminNotes('')
                fetchAllHotelsForStats() // Refresh stats
                fetchHotels() // Refresh the list
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to reject hotel')
        } finally {
            setActionLoading(false)
        }
    }

    // Toggle Recommended status
    const toggleRecommended = async (hotelId, currentStatus) => {
        try {
            setUpdatingRecommended(true)
            const { data } = await axios.put(`/api/hotels/${hotelId}`, {
                isRecommended: !currentStatus
            }, {
                headers: { Authorization: `Bearer ${await getToken()}` }
            })

            if (data.success) {
                toast.success(`Recommended status updated for hotel.`)
                fetchHotels()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update Recommended status')
        } finally {
            setUpdatingRecommended(false)
        }
    }

    useEffect(() => {
        if (user) {
            fetchAllHotelsForStats() // Load stats immediately
            fetchHotels() // Load filtered hotels
        }
    }, [user])

    useEffect(() => {
        if (user) {
            fetchHotels() // Reload filtered hotels when filter changes
        }
    }, [filter])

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
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            {/* Modern Header */}
            <div className="bg-white shadow-lg border-b border-gray-100">
                <div className="px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-lg">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H9m0 0H5m0 0h2M7 7h10M7 11h10M7 15h10" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                                    Hotel Management Dashboard
                                </h1>
                                <p className="text-gray-600 mt-1">Manage hotel registrations and approvals</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="text-right">
                                <p className="text-sm text-gray-500">Admin Panel</p>
                                <p className="font-semibold text-gray-800">{user?.email}</p>
                            </div>
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                                {user?.username?.[0] || 'A'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="px-8 py-8">
                {/* Stats Dashboard */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {[
                        { 
                            key: 'pending', 
                            label: 'Pending Approval', 
                            count: stats.pending, 
                            gradient: 'from-amber-400 to-orange-500',
                            icon: '⏳',
                            description: 'Awaiting review'
                        },
                        { 
                            key: 'approved', 
                            label: 'Approved Hotels', 
                            count: stats.approved, 
                            gradient: 'from-emerald-400 to-green-500',
                            icon: '✅',
                            description: 'Active hotels'
                        },
                        { 
                            key: 'rejected', 
                            label: 'Rejected', 
                            count: stats.rejected, 
                            gradient: 'from-red-400 to-pink-500',
                            icon: '❌',
                            description: 'Declined applications'
                        },
                        { 
                            key: 'all', 
                            label: 'Total Hotels', 
                            count: stats.total, 
                            gradient: 'from-blue-400 to-indigo-500',
                            icon: '🏨',
                            description: 'All registrations'
                        }
                    ].map(stat => (
                        <div key={stat.key} className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 cursor-pointer transform hover:-translate-y-1" onClick={() => setFilter(stat.key)}>
                            <div className="flex items-center justify-between mb-4">
                                <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.gradient} text-white text-2xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                                    {stat.icon}
                                </div>
                                <div className="text-right">
                                    {statsLoading ? (
                                        <div className="text-3xl font-bold text-gray-300 animate-pulse">--</div>
                                    ) : (
                                        <div className="text-3xl font-bold text-gray-800">{stat.count}</div>
                                    )}
                                    <div className="text-sm text-gray-500">{stat.description}</div>
                                </div>
                            </div>
                            <h3 className="font-semibold text-gray-800 mb-1">{stat.label}</h3>
                            <div className={`h-2 rounded-full bg-gradient-to-r ${stat.gradient} opacity-20`}></div>
                        </div>
                    ))}
                </div>

                {/* Filter Tabs */}
                <div className="flex flex-wrap gap-3 mb-8">
                    {[
                        { key: 'pending', label: 'Pending Review', color: 'amber', icon: '⏳' },
                        { key: 'approved', label: 'Approved', color: 'green', icon: '✅' },
                        { key: 'rejected', label: 'Rejected', color: 'red', icon: '❌' },
                        { key: 'all', label: 'All Hotels', color: 'blue', icon: '🏨' }
                    ].map(tab => {
                        const count = tab.key === 'all' ? stats.total : stats[tab.key] || 0;
                        const isActive = filter === tab.key;
                        
                        return (
                            <button
                                key={tab.key}
                                onClick={() => setFilter(tab.key)}
                                className={`flex items-center gap-3 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                                    isActive
                                        ? `bg-gradient-to-r from-${tab.color}-500 to-${tab.color}-600 text-white shadow-lg transform scale-105`
                                        : 'bg-white text-gray-600 hover:bg-gray-50 shadow-md hover:shadow-lg border border-gray-200'
                                }`}
                            >
                                <span className="text-lg">{tab.icon}</span>
                                <span>{tab.label}</span>
                                <span className={`px-2 py-1 rounded-full text-xs ${
                                    isActive ? 'bg-white bg-opacity-20' : 'bg-gray-100'
                                }`}>
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Hotels Grid */}
                {hotels.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="text-6xl mb-4">🏨</div>
                        <p className="text-xl text-gray-500 mb-2">No hotels found</p>
                        <p className="text-gray-400">No hotels match the current filter: "{filter}"</p>
                    </div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {hotels.map((hotel) => (
                            <div key={hotel._id} className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 group hover:-translate-y-1">
                                {/* Hotel Header */}
                                <div className={`p-6 bg-gradient-to-r ${
                                    hotel.status === 'approved' ? 'from-green-500 to-emerald-600' :
                                    hotel.status === 'rejected' ? 'from-red-500 to-pink-600' :
                                    'from-amber-500 to-orange-600'
                                }`}>
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="text-xl font-bold text-white">{hotel.name}</h3>
                                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-white bg-opacity-20 text-white">
                                            {hotel.status.toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-white opacity-90">
                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="text-sm">{hotel.address}</span>
                                    </div>
                                </div>

                                {/* Hotel Details */}
                                <div className="p-6">
                                    <div className="space-y-3 mb-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                                                </svg>
                                            </div>
                                            <span className="text-gray-600 font-medium">{hotel.contact}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                                <svg className="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <span className="text-gray-600">Owner: <span className="font-medium">{
                                                hotel.owner?.username && hotel.owner.username !== 'User'
                                                    ? hotel.owner.username
                                                    : hotel.owner?.email?.split('@')[0] || 'Unknown'
                                            }</span></span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                                <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <span className="text-gray-600">Submitted: <span className="font-medium">{new Date(hotel.createdAt).toLocaleDateString()}</span></span>
                                        </div>
                                        {hotel.approvedAt && (
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                                                    <svg className="w-4 h-4 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                    </svg>
                                                </div>
                                                <span className="text-gray-600">Approved: <span className="font-medium">{new Date(hotel.approvedAt).toLocaleDateString()}</span></span>
                                            </div>
                                        )}
                                    </div>

                                    {hotel.adminNotes && (
                                        <div className="bg-gray-50 rounded-xl p-4 mb-4">
                                            <p className="text-sm text-gray-500 font-medium mb-2">Admin Notes:</p>
                                            <p className="text-gray-700">{hotel.adminNotes}</p>
                                        </div>
                                    )}

                                    {hotel.status === 'approved' && (
                                        <div className="mb-4">
                                            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                                                        <svg className="w-4 h-4 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                        </svg>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-800">Recommended</p>
                                                        <p className="text-sm text-gray-600">Mark as featured hotel</p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => toggleRecommended(hotel._id, hotel.isRecommended)}
                                                    disabled={updatingRecommended}
                                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                                                        hotel.isRecommended ? 'bg-yellow-500' : 'bg-gray-200'
                                                    }`}
                                                >
                                                    <span
                                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                                            hotel.isRecommended ? 'translate-x-6' : 'translate-x-1'
                                                        }`}
                                                    />
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {hotel.status === 'pending' && (
                                        <button
                                            onClick={() => setSelectedHotel(hotel)}
                                            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 px-4 rounded-xl transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
                                        >
                                            Review Application
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Review Modal */}
            {selectedHotel && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-2xl shadow-2xl transform transition-all duration-300">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-gray-800">Review Hotel Application</h3>
                                <p className="text-gray-600">{selectedHotel.name}</p>
                            </div>
                        </div>
                        
                        <div className="bg-gray-50 rounded-xl p-6 mb-6">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Hotel Name</p>
                                    <p className="font-semibold">{selectedHotel.name}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Owner</p>
                                    <p className="font-semibold">{selectedHotel.owner?.username}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Location</p>
                                    <p className="font-semibold">{selectedHotel.address}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Contact</p>
                                    <p className="font-semibold">{selectedHotel.contact}</p>
                                </div>
                            </div>
                        </div>
                        
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                                Admin Notes <span className="text-gray-500">(Optional for approval, Required for rejection)</span>
                            </label>
                            <textarea
                                value={adminNotes}
                                onChange={(e) => setAdminNotes(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                rows="4"
                                placeholder="Add your review notes here..."
                            />
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => approveHotel(selectedHotel._id)}
                                disabled={actionLoading}
                                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-3 px-6 rounded-xl transition-all duration-300 font-medium disabled:opacity-50 shadow-lg hover:shadow-xl transform hover:scale-105"
                            >
                                {actionLoading ? 'Processing...' : '✅ Approve'}
                            </button>
                            <button
                                onClick={() => rejectHotel(selectedHotel._id)}
                                disabled={actionLoading || !adminNotes.trim()}
                                className="flex-1 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white py-3 px-6 rounded-xl transition-all duration-300 font-medium disabled:opacity-50 shadow-lg hover:shadow-xl transform hover:scale-105"
                            >
                                {actionLoading ? 'Processing...' : '❌ Reject'}
                            </button>
                            <button
                                onClick={() => {
                                    setSelectedHotel(null)
                                    setAdminNotes('')
                                }}
                                className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AdminHotelApprovals