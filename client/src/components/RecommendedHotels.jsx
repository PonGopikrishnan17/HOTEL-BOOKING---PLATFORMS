import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext';
import Title from './Title';
import HotelCard from './HotelCard';

const RecommendedHotels = () => {

    const { axios, getToken } = useAppContext();
    const [hotels, setHotels] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchHotels = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get('/api/hotels/recommended', {
                headers: { Authorization: `Bearer ${await getToken()}` }
            });
            if (data.success) {
                setHotels(data.hotels);
            }
        } catch (error) {
            console.error('Error fetching recommended hotels:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHotels();
    }, []);

    const recommended = hotels;

    return recommended.length > 0 && (
        <div className='flex flex-col items-center px-6 md:px-16 lg:px-24 bg-slate-50 py-20'>
            <Title title="Recommended Hotels" subTitle="Discover our handpicked selection of exceptional properties around the world, offering unparalleled luxury and unforgettable experiences." />
            <div className='flex flex-wrap items-center justify-center gap-6 mt-20'>
                {recommended.slice(0, 4).map((hotel, index) => (
                    <HotelCard key={hotel._id} hotel={hotel} index={index} />
                ))}
            </div>
        </div>
    )
}

export default RecommendedHotels