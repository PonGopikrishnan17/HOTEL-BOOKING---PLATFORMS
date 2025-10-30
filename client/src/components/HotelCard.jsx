import React from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../assets/assets'

const HotelCard = ({hotel, index}) => {
  // Add null checks to prevent errors
  if (!hotel) {
    return null;
  }

  return (
    <Link to={'/hotels/' + hotel._id} onClick={()=> scrollTo(0,0)} key={hotel._id}
    className='relative max-w-70 w-full rounded-xl overflow-hidden bg-white text-gray-500/90 shadow-[0px_4px_4px_rgba(0,0,0,0.05)]'>
        <img
            src={hotel.image || assets.roomImg1}
            alt={hotel.name || 'Hotel Image'}
            className="w-full h-48 object-cover"
            onError={(e) => {
                e.target.src = assets.roomImg1;
            }}
        />

       {/* Removed Recommended badge as per user request */}
       {/* {hotel.isRecommended && (
         <p className='px-3 py-1 absolute top-3 left-3 text-xs bg-orange-500 text-white font-medium rounded-full'>Featured Hotel</p>
       )} */}
       {(index === 1 || index === 3) && (
         <p className='px-3 py-1 absolute top-3 left-3 text-xs bg-white text-gray-800 font-medium rounded-full'>Best Seller</p>
       )}

        <div className='p-4 pt-5'>
            <div className='flex items-center justify-between'>
                <p className='font-playfair text-xl font-medium text-gray-800'>{hotel.name || 'Hotel Name'}</p>
                <div className='flex items-center gap-1'>
                    <img src={assets.starIconFilled} alt="star-icon" /> 4.5
                </div>
            </div>
            <div className='flex items-center gap-1 text-sm'>
                <img src={assets.locationIcon} alt="location-icon" />
                <span>{hotel.address || 'Address not available'}</span>
            </div>
            <div className='flex items-center gap-1 text-sm'>
                <span>📞</span>
                <span>{hotel.contact || 'Contact not available'}</span>
            </div>
            <p className='text-sm mt-2 text-gray-600'>{hotel.description || 'A beautiful hotel offering comfortable stays with modern amenities.'}</p>
            <div className='flex items-center justify-between mt-4'>
                <p><span className='text-xl text-gray-800'>{hotel.city || 'City not available'}</span></p>
                <button className='px-4 py-2 text-sm font-medium border border-gray-300 rounded hover:bg-gray-50 transition-all cursor-pointer'>View Details</button>
            </div>
        </div>
    </Link>
  )
}

export default HotelCard
