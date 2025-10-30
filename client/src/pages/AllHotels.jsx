import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import Title from '../components/Title'
import HotelCard from '../components/HotelCard'

const AllHotels = () => {
    const { axios, getToken } = useAppContext()
    const [hotels, setHotels] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')

    const fetchHotels = async () => {
        try {
            setLoading(true)
            const { data } = await axios.get('/api/hotels/approved', {
                headers: { Authorization: `Bearer ${await getToken()}` }
            })
            if (data.success) {
                setHotels(data.hotels)
            }
        } catch (error) {
            console.error('Error fetching hotels:', error)
        } finally {
            setLoading(false)
        }
    }

    const filteredHotels = hotels.filter(hotel =>
        hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hotel.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hotel.address.toLowerCase().includes(searchTerm.toLowerCase())
    )

    useEffect(() => {
        fetchHotels()
    }, [])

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
        <div className='px-6 md:px-16 lg:px-24 py-20'>
            <Title
                title="All Hotels"
                subTitle="Browse through all our approved hotels and find the perfect accommodation for your stay."
            />

            {/* Search Bar */}
            <div className="mt-8 mb-8">
                <input
                    type="text"
                    placeholder="Search hotels by name, city, or address..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {/* Hotels Grid */}
            {filteredHotels.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-gray-500 text-lg">No hotels found matching your search.</p>
                </div>
            ) : (
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'>
                    {filteredHotels.map((hotel, index) => (
                        <HotelCard key={hotel._id} hotel={hotel} index={index} />
                    ))}
                </div>
            )}
        </div>
    )
}

export default AllHotels
