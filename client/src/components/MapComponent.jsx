import React, { useState, useEffect } from 'react'

const MapComponent = ({ address, city }) => {
  const [mapData, setMapData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const geocodeAddress = async () => {
      try {
        setLoading(true)
        setError(null)

        // If address or city is missing, try with just what we have
        let searchQuery = '';
        if (address && city) {
          searchQuery = `${address}, ${city}`;
        } else if (address) {
          searchQuery = address;
        } else if (city) {
          searchQuery = city;
        } else {
          setError('No location information available');
          setLoading(false);
          return;
        }

        const query = encodeURIComponent(searchQuery);
        
        // Try different geocoding services for better results
        let response, data;
        
        try {
          // Primary: Nominatim (OpenStreetMap)
          response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=3&countrycodes=in&addressdetails=1`
          );
          data = await response.json();
        } catch (nominatimError) {
          console.warn('Nominatim failed, trying alternative:', nominatimError);
          throw new Error('Geocoding service unavailable');
        }

        if (data && data.length > 0) {
          const location = data[0];
          const { lat, lon, display_name } = location;
          const latNum = parseFloat(lat);
          const lonNum = parseFloat(lon);
          
          // Create a bbox around the location
          const delta = 0.005; // Smaller area for better zoom
          const bbox = `${lonNum - delta},${latNum - delta},${lonNum + delta},${latNum + delta}`;
          
          setMapData({
            lat: latNum,
            lon: lonNum,
            bbox: bbox,
            displayName: display_name,
            marker: `${latNum},${lonNum}`
          });
          setError(null);
        } else {
          // Try with just the city if full address didn't work
          if (address && city && retryCount === 0) {
            setRetryCount(1);
            setTimeout(() => geocodeAddress(), 1000);
            return;
          }
          setError('Location not found on map');
        }
      } catch (err) {
        console.error('Geocoding error:', err);
        setError('Unable to load map. Please check your internet connection.');
      } finally {
        setLoading(false);
      }
    };

    if ((address || city) && retryCount < 2) {
      geocodeAddress();
    } else if (!address && !city) {
      setError('Location information not available');
      setLoading(false);
    }
  }, [address, city, retryCount]);

  const handleRetry = () => {
    setRetryCount(0);
    setError(null);
  };

  if (loading) {
    return (
      <div className='w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2'></div>
          <p className='text-gray-600'>Loading map...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300'>
        <div className='text-center'>
          <div className='text-red-500 mb-2'>
            <svg className="mx-auto h-8 w-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <p className='text-red-600 text-sm mb-3'>{error}</p>
          <button 
            onClick={handleRetry}
            className='px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dull transition-all text-sm'
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!mapData) {
    return (
      <div className='w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300'>
        <p className='text-gray-600'>Map not available</p>
      </div>
    );
  }

  const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${mapData.bbox}&layer=mapnik&marker=${mapData.marker}`;

  return (
    <div className='w-full h-64 rounded-lg overflow-hidden shadow-md border'>
      <iframe
        src={embedUrl}
        width="100%"
        height="100%"
        style={{ border: 0 }}
        title={`Hotel Location Map - ${mapData.displayName || 'Location'}`}
        loading="lazy"
        onError={() => setError('Map failed to load')}
      />
      
      {/* Location info overlay */}
      <div className='bg-white bg-opacity-90 px-3 py-1 text-xs text-gray-600 border-t'>
        📍 {address || city || 'Hotel Location'}
      </div>
    </div>
  );
}

export default MapComponent