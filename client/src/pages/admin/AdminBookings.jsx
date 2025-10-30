import React, { useEffect } from 'react';
import Title from '../../components/Title';
import { useAppContext } from '../../context/AppContext';

const AdminBookings = () => {
  const { currency, adminBookings, adminBookingsPagination, adminBookingsLoading, fetchAdminBookings } = useAppContext();

  useEffect(() => {
    fetchAdminBookings();
  }, []);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= adminBookingsPagination.totalPages) {
      fetchAdminBookings(newPage);
    }
  };

  return (
    <div>
      <Title title="Admin Bookings" subTitle="View and manage all bookings on the platform" />
      {adminBookingsLoading ? (
        <p>Loading bookings...</p>
      ) : (
        <>
          <table className="w-full border border-gray-300 rounded">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-2 px-4 border-b">Booking ID</th>
                <th className="py-2 px-4 border-b">Hotel</th>
                <th className="py-2 px-4 border-b">Room</th>
                <th className="py-2 px-4 border-b">User</th>
                <th className="py-2 px-4 border-b">Check-In</th>
                <th className="py-2 px-4 border-b">Check-Out</th>
                <th className="py-2 px-4 border-b">Guests</th>
                <th className="py-2 px-4 border-b">Total Price</th>
                <th className="py-2 px-4 border-b">Status</th>
              </tr>
            </thead>
            <tbody>
              {adminBookings.map((booking) => (
                <tr key={booking._id} className="text-sm text-gray-700">
                  <td className="py-2 px-4 border-b">{booking.orderReference}</td>
                  <td className="py-2 px-4 border-b">{booking.hotel?.name || 'N/A'}</td>
                  <td className="py-2 px-4 border-b">{booking.room?.roomType || 'N/A'}</td>
                  <td className="py-2 px-4 border-b">{booking.user?.username || 'N/A'}</td>
                  <td className="py-2 px-4 border-b">{new Date(booking.checkInDate).toLocaleDateString()}</td>
                  <td className="py-2 px-4 border-b">{new Date(booking.checkOutDate).toLocaleDateString()}</td>
                  <td className="py-2 px-4 border-b">{booking.guests}</td>
                  <td className="py-2 px-4 border-b">{currency} {booking.totalPrice}</td>
                  <td className="py-2 px-4 border-b">{booking.status}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-between mt-4">
            <button
              disabled={adminBookingsPagination.currentPage === 1}
              onClick={() => handlePageChange(adminBookingsPagination.currentPage - 1)}
              className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
            >
              Previous
            </button>
            <span className="self-center">
              Page {adminBookingsPagination.currentPage} of {adminBookingsPagination.totalPages}
            </span>
            <button
              disabled={adminBookingsPagination.currentPage === adminBookingsPagination.totalPages}
              onClick={() => handlePageChange(adminBookingsPagination.currentPage + 1)}
              className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminBookings;
