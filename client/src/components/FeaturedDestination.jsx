import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext';
import Title from './Title';
import HotelCard from './HotelCard';

const FeaturedDestination = () => {
    const { axios, getToken, navigate, refreshRooms } = useAppContext();
    const [hotels, setHotels] = useState([]);

    const fetchFeaturedHotels = async () => {
        try {
            const { data } = await axios.get('/api/hotels/featured', { headers: { Authorization: `Bearer ${await getToken()}` } });
            if (data.success) {
                setHotels(data.hotels);
            }
        } catch (error) {
            console.error('Error fetching featured hotels:', error);
        }
    };

    useEffect(() => {
        fetchFeaturedHotels();
    }, [refreshRooms]);

    return hotels.length > 0 && (
        <div className='flex flex-col items-center px-6 md:px-16 lg:px-24 bg-slate-50 py-20'>
            <Title title="Featured Destination" subTitle="Discover our handpicked selection of exceptional properties around the world, offering unparalleled luxury and unforgettable experiences." />
            <div className='flex flex-wrap items-center justify-center gap-6 mt-20'>
                {hotels.slice(0, 4).map((hotel, index) => {
                    // Set first room image as hotel image if available
                    if (hotel.rooms && hotel.rooms.length > 0 && hotel.rooms[0].images && hotel.rooms[0].images.length > 0) {
                        hotel.image = hotel.rooms[0].images[0];
                    }
                    return <HotelCard key={hotel._id} hotel={hotel} index={index} />
                })}
            </div>
            <button onClick={() => {
                navigate('/hotels');
                scrollTo(0, 0);
            }} className='my-16 px-4 py-2 text-sm font-medium border border-gray-300 rounded bg-white hover:bg-gray-50 transition-all cursor-pointer'>
                View All Destinations
            </button>
        </div>
    )
}

export default FeaturedDestination
