import React, { useEffect, useState } from 'react'
import { roomsDummyData } from '../../assets/assets'
import Title from '../../components/Title'
import { useAppContext } from '../../context/AppContext'

const ListRoom = () => {

    const [rooms, setRooms] = useState([])
    const { axios, getToken, user, toast, currency, refreshRooms } = useAppContext()

    
    // Fetch Rooms of the Hotel Owner
    const fetchRooms = async () => {
        try {
            const { data } = await axios.get('/api/rooms/owner', { headers: { Authorization: `Bearer ${await getToken()}` } })
            if (data.success) {
                setRooms(data.rooms)
                // Show message if user doesn't have hotels yet
                if (data.rooms.length === 0 && data.message) {
                    toast(data.message)
                }
            }
            else {
                toast.error(data.message)
            }
        } catch (error) {
            console.error('Error fetching rooms:', error)
            toast.error(error.response?.data?.message || error.message || 'Failed to fetch rooms')
        }
    }

     // Toggle Availability of the Room
    const toggleAvailability = async (roomId) => {
        const { data } = await axios.post("/api/rooms/toggle-availability", { roomId }, { headers: { Authorization: `Bearer ${await getToken()}`}})
        if (data.success) {
            toast.success(data.message)
            fetchRooms()
        } else {
            toast.error(data.message)
        }
    }

    useEffect(()=>{
        if(user){
            fetchRooms();
        }
    },[user])

    useEffect(()=>{
        if(refreshRooms){
            fetchRooms();
        }
    },[refreshRooms])

  return (
    <div>
      <Title align='left' font='outfit' title='Room Listings' subTitle='View, edit, or manage all listed rooms. Keep the information up-to-date to provide the best experience for users.'/>
      <p className='text-gray-500 mt-8'>All Rooms</p>

      {rooms.length === 0 ? (
        <div className='w-full max-w-3xl text-center py-12 mt-3'>
          <div className='text-gray-500'>
            <p className='text-lg mb-4'>No rooms found</p>
            <p className='text-sm mb-6'>You need to register a hotel first and then add rooms to it.</p>
            <div className='space-y-3'>
              <p className='text-sm'>To get started:</p>
              <ol className='text-sm text-left max-w-md mx-auto space-y-2'>
                <li className='flex items-center'>
                  <span className='bg-blue-100 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3'>1</span>
                  Register your hotel using the "Register Hotel" option
                </li>
                <li className='flex items-center'>
                  <span className='bg-blue-100 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3'>2</span>
                  Add rooms to your hotel using the "Add Room" option
                </li>
                <li className='flex items-center'>
                  <span className='bg-blue-100 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3'>3</span>
                  Manage your rooms here
                </li>
              </ol>
            </div>
          </div>
        </div>
      ) : (
        <div className='w-full max-w-3xl text-left border border-gray-300 rounded-lg max-h-80 overflow-y-scroll mt-3'>
          <table className='w-full'>
          <thead className='bg-gray-50'>
              <tr>
                  <th className='py-3 px-4 text-gray-800 font-medium'>Name</th>
                  <th className='py-3 px-4 text-gray-800 font-medium max-sm:hidden'>Facility</th>
                  <th className='py-3 px-4 text-gray-800 font-medium'>Price / night</th>
                  <th className='py-3 px-4 text-gray-800 font-medium text-center'>Actions</th>
              </tr>
          </thead>
          <tbody className='text-sm'>
          {
          rooms.map((item, index)=>(
          <tr key={index}>
              <td className='py-3 px-4 text-gray-700 border-t border-gray-300'>
                  {item.roomType}
              </td>
              <td className='py-3 px-4 text-gray-700 border-t border-gray-300 max-sm:hidden'>
                  {item.amenities.join(', ')}
              </td>
              <td className='py-3 px-4 text-gray-700 border-t border-gray-300'>
                  {currency}{item.pricePerNight}
              </td>
              <td className='py-3 px-4 border-t border-gray-300 text-sm text-red-500 text-center'>
                  <label className='relative inline-flex items-center cursor-pointer text-gray-900 gap-3'>
                      <input onChange={()=>toggleAvailability(item._id)} type="checkbox" className='sr-only peer' checked={!!item.isAvailable}/>
                      <div className="w-12 h-7 bg-slate-300 rounded-full peer peer-checked:bg-blue-600 transition-colors duration-200"></div>
                      <span className="dot absolute left-1 top-1 w-5 h-5 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-5"></span>
                  </label>
              </td>
          </tr>
          ))
          }
          </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default ListRoom
