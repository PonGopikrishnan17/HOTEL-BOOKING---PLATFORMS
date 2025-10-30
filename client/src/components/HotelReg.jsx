import React, { useState } from 'react'
import { assets, states } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast';

const HotelReg = () => {

    const {setShowHotelReg, axios, getToken, setIsOwner, navigate, fetchUser} = useAppContext();

    const [name, setName] = useState("")
    const [address, setAddress] = useState("")
    const [contact, setContact] = useState("")
    const [state, setState] = useState("")
    const [checkInTime, setCheckInTime] = useState("15:00")
    const [checkOutTime, setCheckOutTime] = useState("11:00")
    const [lateCheckoutFee, setLateCheckoutFee] = useState("500")

    const onSubmitHandler = async (event) =>{
        try {
            event.preventDefault();
            const {data} = await axios.post('/api/hotels', {
                name, 
                contact, 
                address, 
                city: state,
                checkInPolicy: {
                    standardTime: checkInTime,
                    earliestTime: checkInTime,
                    latestTime: '23:00'
                },
                checkOutPolicy: {
                    standardTime: checkOutTime,
                    latestTime: '12:00',
                    extendedCheckout: {
                        available: true,
                        fee: parseInt(lateCheckoutFee)
                    }
                }
            }, {headers: {Authorization: `Bearer ${await getToken()} `}})

            if(data.success){
                toast.success(data.message)

                // Reset form
                setName('');
                setAddress('');
                setContact('');
                setState('');
                setCheckInTime('15:00');
                setCheckOutTime('11:00');
                setLateCheckoutFee('500');

                setShowHotelReg(false);

                // Wait a bit for the backend to update, then refetch user data
                setTimeout(async () => {
                    await fetchUser(); // This will update isOwner correctly
                    navigate('/owner/hotels'); // Navigate to hotels list
                }, 500);

            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }

    }

  return (
    <div onClick={()=> setShowHotelReg(false)} className='fixed top-0 bottom-0 left-0 right-0 z-100 flex items-center justify-center bg-black/70'>
      <form onSubmit={onSubmitHandler}  onClick={(e)=> e.stopPropagation()} className='flex bg-white rounded-xl max-w-4xl max-md:mx-2'>
        <img src={assets.regImage} alt="reg-image" className='w-1/2 rounded-xl hidden md:block'/>

        <div className='relative flex flex-col items-center md:w-1/2 p-8 md:p-10'>
            <img src={assets.closeIcon} alt="close-icon" className='absolute top-4 right-4 h-4 w-4 cursor-pointer' onClick={()=> setShowHotelReg(false)}/>
            <p className='text-2xl font-semibold mt-6'>Register New Hotel</p>

            {/* Hotel Name */}
            <div className='w-full mt-4'>
                <label htmlFor="name" className="font-medium text-gray-500">
                    Hotel Name
                </label>
                <input id='name' onChange={(e)=>setName(e.target.value)} value={name} type="text" placeholder="Type here" className="border border-gray-200 rounded w-full px-3 py-2.5 mt-1 outline-indigo-500 font-light" required/>
            </div>
            {/* Phone */}
            <div className='w-full mt-4'>
                <label htmlFor="contact" className="font-medium text-gray-500">
                    Phone
                </label>
                <input onChange={(e)=>setContact(e.target.value)} value={contact} id='contact' type="text" placeholder="Type here" className="border border-gray-200 rounded w-full px-3 py-2.5 mt-1 outline-indigo-500 font-light" required/>
            </div>
            {/* Address */}
            <div className='w-full mt-4'>
                <label htmlFor="address" className="font-medium text-gray-500">
                    Address
                </label>
                <input onChange={(e)=>setAddress(e.target.value)} value={address} id='address' type="text" placeholder="Type here" className="border border-gray-200 rounded w-full px-3 py-2.5 mt-1 outline-indigo-500 font-light" required/>
            </div>
            {/* Select State Drop Down */}
            <div className='w-full mt-4 max-w-60 mr-auto'>
                <label htmlFor="state" className="font-medium text-gray-500">State</label>
                <select onChange={(e)=>setState(e.target.value)} value={state} id="state" className="border border-gray-200 rounded w-full px-3 py-2.5 mt-1 outline-indigo-500 font-light" required>
                    <option value="">Select State</option>
                    {states.map((state)=>(
                        <option key={state} value={state}>{state}</option>
                    ))}
                </select>
            </div>

            {/* Hotel Policies Section */}
            <div className='w-full mt-6 border-t pt-4'>
                <p className='text-lg font-medium text-gray-700 mb-4'>Hotel Policies</p>
                
                {/* Check-in and Check-out Times */}
                <div className='grid grid-cols-2 gap-4'>
                    <div>
                        <label htmlFor="checkInTime" className="font-medium text-gray-500">
                            Standard Check-in Time
                        </label>
                        <select 
                            onChange={(e)=>setCheckInTime(e.target.value)} 
                            value={checkInTime} 
                            id="checkInTime" 
                            className="border border-gray-200 rounded w-full px-3 py-2.5 mt-1 outline-indigo-500 font-light"
                        >
                            <option value="14:00">2:00 PM</option>
                            <option value="14:30">2:30 PM</option>
                            <option value="15:00">3:00 PM</option>
                            <option value="15:30">3:30 PM</option>
                            <option value="16:00">4:00 PM</option>
                        </select>
                    </div>
                    
                    <div>
                        <label htmlFor="checkOutTime" className="font-medium text-gray-500">
                            Standard Check-out Time
                        </label>
                        <select 
                            onChange={(e)=>setCheckOutTime(e.target.value)} 
                            value={checkOutTime} 
                            id="checkOutTime" 
                            className="border border-gray-200 rounded w-full px-3 py-2.5 mt-1 outline-indigo-500 font-light"
                        >
                            <option value="10:00">10:00 AM</option>
                            <option value="10:30">10:30 AM</option>
                            <option value="11:00">11:00 AM</option>
                            <option value="11:30">11:30 AM</option>
                            <option value="12:00">12:00 PM</option>
                        </select>
                    </div>
                </div>

                {/* Late Checkout Fee */}
                <div className='w-full mt-4 max-w-48'>
                    <label htmlFor="lateCheckoutFee" className="font-medium text-gray-500">
                        Late Checkout Fee (₹)
                    </label>
                    <input 
                        onChange={(e)=>setLateCheckoutFee(e.target.value)} 
                        value={lateCheckoutFee} 
                        id='lateCheckoutFee' 
                        type="number" 
                        placeholder="500" 
                        className="border border-gray-200 rounded w-full px-3 py-2.5 mt-1 outline-indigo-500 font-light"
                    />
                </div>
            </div>
            <button className='bg-indigo-500 hover:bg-indigo-600 transition-all text-white mr-auto px-6 py-2 rounded cursor-pointer mt-6'>
            Register
            </button>
        </div>

      </form>
    </div>
  )
}

export default HotelReg
