import React, { useState, useEffect } from 'react'
import Title from '../../components/Title'
import { assets } from '../../assets/assets'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const AddRoom = () => {

    const {axios, getToken, user, triggerRoomRefresh} = useAppContext()

    const [hotels, setHotels] = useState([])
    const [selectedHotel, setSelectedHotel] = useState('')
    const [selectedHotelStatus, setSelectedHotelStatus] = useState('') // New state for hotel status
    const [images, setImages] = useState({
        1: null,
        2: null,
        3: null,
        4: null
    })
    const [inputs, setInputs] = useState({
        roomType: '',
        pricePerNight: '',
        amenities: {
            'Free WiFi': false,
            'Free Breakfast': false,
            'Room Service': false,
            'Mountain View': false,
            'Pool Access': false
        }
    })

    const [loading, setLoading] = useState(false)
    
    // Fetch hotels for selection
    const fetchHotels = async () => {
        try {
            const { data } = await axios.get('/api/hotels/owner', { 
                headers: { Authorization: `Bearer ${await getToken()}` } 
            })
            if (data.success) {
                setHotels(data.hotels)
                if (data.hotels.length === 1) {
                    setSelectedHotel(data.hotels[0]._id) // Auto-select if only one hotel
                    setSelectedHotelStatus(data.hotels[0].status) // Set status for auto-selected hotel
                }
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error('Failed to fetch hotels')
        }
    }

    // Handle hotel selection change
    const handleHotelChange = (hotelId) => {
        setSelectedHotel(hotelId)
        const hotel = hotels.find(h => h._id === hotelId)
        setSelectedHotelStatus(hotel ? hotel.status : '')
    }
    
    const onSubmitHandler = async (e) => {
        e.preventDefault()
        if(selectedHotelStatus === 'pending'){
            toast.error("Hotel is Pending. You cannot add rooms until approval.")
            return;
        }
        // Check if all inputs are filled
        if(!selectedHotel || !inputs.roomType || !inputs.pricePerNight  || !Object.values(inputs.amenities).some(value => value) || !Object.values(images).some(image => image)){
            toast.error("Please fill in all the details including selecting a hotel");
            return;
        }
        setLoading(true);
        try {
            const formData = new FormData()
            formData.append('hotelId', selectedHotel)
            formData.append('roomType', inputs.roomType)
            formData.append('pricePerNight', inputs.pricePerNight)
            // Converting Amenities to Array & keeping only enabled Amenities
            const amenities = Object.keys(inputs.amenities).filter(key => inputs.amenities[key])
            formData.append('amenities', JSON.stringify(amenities))

            // Adding Images to FormData
            Object.keys(images).forEach((key)=>{
                images[key] && formData.append('images', images[key])
            })
            const { data } = await axios.post('/api/rooms/', formData, {headers: {Authorization: `Bearer ${await getToken()}`}})
            if(data.success){
                toast.success(data.message)
                setInputs({
                    roomType: '',
                    pricePerNight: '',
                    amenities: {
                        'Free WiFi': false,
                        'Free Breakfast': false,
                        'Room Service': false,
                        'Mountain View': false,
                        'Pool Access': false
                    }
                })
                setImages({1: null, 2: null, 3: null, 4: null})
                // Trigger refresh and redirect to list page
                triggerRoomRefresh()
                window.location.href = '/owner/list-room'
            }else{
                toast.error(data.message)
            }
       
        } catch (error) {
            if(error.response && error.response.data && error.response.data.message){
                toast.error(error.response.data.message)
            } else {
                toast.error(error.message)
            }
        }finally{
            setLoading(false);
        }
    }

    useEffect(() => {
        if (user) {
            fetchHotels()
        }
    }, [user])

    if (hotels.length === 0) {
        return (
            <div className="text-center py-12">
                <Title align='center' font='outfit' title='No Hotels Found' subTitle='You need to register at least one hotel before adding rooms.' />
                <p className="text-gray-500 mb-4">Please register a hotel first</p>
                <button 
                    onClick={() => window.location.href = '/owner/hotels'}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
                >
                    Manage Hotels
                </button>
            </div>
        )
    }

  return (
    <form onSubmit={onSubmitHandler}>
      <Title align='left' font='outfit' title='Add Room' subTitle='Fill in the details carefully and accurate room details, pricing, and amenities, to enhance the user booking experience.' />
      
      {/* Hotel Selection */}
      <div className='max-w-sm mt-8'>
        <p className='text-gray-800 mb-2'>Select Hotel *</p>
        <select 
          value={selectedHotel} 
          onChange={(e) => handleHotelChange(e.target.value)}
          className='border border-gray-300 rounded p-2 w-full'
          required
        >
          <option value="">Choose a hotel...</option>
          {hotels.map((hotel) => (
            <option key={hotel._id} value={hotel._id}>
              {hotel.name} - {hotel.city}
            </option>
          ))}
        </select>
      </div>

      {selectedHotelStatus === 'pending' && (
        <p className="text-red-600 mt-4 font-semibold">
          Hotel is Pending. You cannot add rooms until approval.
        </p>
      )}
      
      {/* Upload Area For Images */}
      <p className='text-gray-800 mt-10'>Images</p>
      <div className='grid grid-cols-2 sm:flex gap-4 my-2 flex-wrap'>
        {Object.keys(images).map((key)=>(
            <label htmlFor={`roomImage${key}`} key={key}>
                <img className='max-h-13 cursor-pointer opacity-80'
                 src={images[key] ? URL.createObjectURL(images[key]) : assets.uploadArea} alt="" />
                 <input type="file" accept='image/*' id={`roomImage${key}`} hidden
                 onChange={e=> setImages({...images, [key]: e.target.files[0]})}/>
            </label>
        ))}
      </div>

      <div className='w-full flex max-sm:flex-col sm:gap-4 mt-4'>
        <div className='flex-1 max-w-48'>
            <p className='text-gray-800 mt-4'>Room Type</p>
            <select value={inputs.roomType} onChange={e=> setInputs({...inputs, roomType: e.target.value})}
             className='border opacity-70 border-gray-300 mt-1 rounded p-2 w-full' disabled={selectedHotelStatus === 'pending'}>
                <option value="">Select Room Type</option>
                <option value="Single Bed">Single Bed</option>
                <option value="Double Bed">Double Bed</option>
                <option value="Luxury Room">Luxury Room</option>
                <option value="Family Suite">Family Suite</option>
            </select>
        </div>
        <div>
            <p className='mt-4 text-gray-800'>
                Price <span  className='text-xs'>/night</span>
            </p>
            <input type="number" placeholder='0' className='border border-gray-300 mt-1 rounded p-2 w-24' value={inputs.pricePerNight} onChange={e=> setInputs({...inputs, pricePerNight: e.target.value})} disabled={selectedHotelStatus === 'pending'}/>
        </div>
      </div>

        <p className='text-gray-800 mt-4'>Amenities</p>
        <div className='flex flex-col flex-wrap mt-1 text-gray-400 max-w-sm'>
            {Object.keys(inputs.amenities).map((amenity, index)=>(
                <div key={index}>
                    <input type="checkbox" id={`amenities${index+1}`} checked={inputs.amenities[amenity]} onChange={()=>setInputs({...inputs, amenities: {...inputs.amenities, [amenity]: !inputs.amenities[amenity]}})} disabled={selectedHotelStatus === 'pending'}/>
                    <label htmlFor={`amenities${index+1}`}> {amenity}</label>
                </div>
            ))}
        </div>
        <button className='bg-primary text-white px-8 py-2 rounded mt-8 cursor-pointer' disabled={loading || selectedHotelStatus === 'pending'}>
            {loading ? 'Adding...' : "Add Room"}
        </button>
    </form>
  )
}

export default AddRoom
