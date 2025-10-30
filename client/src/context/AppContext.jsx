import axios from "axios";
import { createContext, useContext, useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useUser, useAuth } from "@clerk/clerk-react";
import { toast } from 'react-hot-toast';

axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL || 'https://quickstay-eight-delta.vercel.app';

const AppContext = createContext();

export const AppProvider = ({ children }) => {

    const currency = import.meta.env.VITE_CURRENCY || "$";
    const navigate = useNavigate();
    const location = useLocation();
    const { user, isLoaded: userLoaded } = useUser();
    const { getToken, isLoaded: authLoaded } = useAuth();
    const [clerkLoaded, setClerkLoaded] = useState(false);

    const [isOwner, setIsOwner] = useState(() => {
        const saved = localStorage.getItem('isOwner');
        return saved ? JSON.parse(saved) : false;
    });
    const [isOwnerLoading, setIsOwnerLoading] = useState(true);
    const [showHotelReg, setShowHotelReg] = useState(false);
    const [searchedCities, setSearchedCities] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [backendUser, setBackendUser] = useState(null); // Store complete user data from backend
    const [showRoleSelection, setShowRoleSelection] = useState(false);
    const [refreshRooms, setRefreshRooms] = useState(false);
    const hasSyncedEmailRef = useRef(false);

    // New state to track scroll to feedback after navigation
    const [scrollToFeedbackAfterNav, setScrollToFeedbackAfterNav] = useState(false);

    // New state to track scroll to about after navigation
    const [scrollToAboutAfterNav, setScrollToAboutAfterNav] = useState(false);

    // New state to track scroll to top after navigation
    const [scrollToTopAfterNav, setScrollToTopAfterNav] = useState(false);

    // Trigger for refreshing approved feedbacks when admin approves reviews
    const [approvedFeedbacksRefreshTrigger, setApprovedFeedbacksRefreshTrigger] = useState(0);

    // Admin bookings state
    const [adminBookings, setAdminBookings] = useState([]);
    const [adminBookingsPagination, setAdminBookingsPagination] = useState({
        currentPage: 1,
        totalPages: 1,
    });
    const [adminBookingsLoading, setAdminBookingsLoading] = useState(false);

    // Scroll to feedback after navigation is now handled in Home.jsx

    const fetchRooms = async () => {
        try {
            const { data } = await axios.get('/api/rooms')
            if(data.success){
                setRooms(data.rooms)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    };

    // Fetch admin bookings with pagination
    const fetchAdminBookings = async (page = 1) => {
        setAdminBookingsLoading(true);
        try {
            const token = await getToken();
            const { data } = await axios.get(`/api/admin/bookings?page=${page}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (data.success) {
                setAdminBookings(data.bookings);
                setAdminBookingsPagination(data.pagination);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
        setAdminBookingsLoading(false);
    };

    // Validate user role selection based on account type
    const validateUserRole = async (selectedRole) => {
        try {
            console.log(`Validating role: ${selectedRole} for user: ${backendUser?.email}`);

            const token = await getToken();
            console.log(`Token exists: ${!!token}`);

            const { data } = await axios.post('/api/user/validate-role',
                { selectedRole },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            console.log('Role validation response:', data);

            if (data.success) {
                // Successful role selection
                toast.success(data.message);
                console.log(`Role selection successful: acting as ${selectedRole} (Account: ${data.accountType})`);

                // Store selected role and account type
                localStorage.setItem('selectedRole', selectedRole);
                localStorage.setItem('accountType', data.accountType);
                localStorage.setItem('roleSelected', 'true');
                setShowRoleSelection(false);

                // Don't automatically navigate, let user choose where to go
                setTimeout(() => {
                    setShowRoleSelection(false);
                }, 200);

                return true;
            } else {
                // Handle specific error types
                if (data.errorType === 'ADMIN_ACCESS_DENIED') {
                    // Special handling for admin access denial
                    toast.error(data.message, {
                        duration: 5000,
                        style: {
                            background: '#ef4444',
                            color: 'white'
                        }
                    });
                    console.log('Admin access denied - keeping role selection open');
                    return false;
                } else {
                    // General validation error
                    console.error('Role validation failed:', data.message);
                    toast.error(data.message);
                    return false;
                }
            }
        } catch (error) {
            console.error('Role validation error:', error);
            const errorMessage = error.response?.data?.message || 'Failed to validate role';
            toast.error(errorMessage);
            return false;
        }
    };

    const fetchUser = async (retryCount = 0) => {
        try {
            setIsOwnerLoading(true);
            console.log('Fetching user data from backend...');

            // Add better error handling for token retrieval
            let token;
            try {
                token = await getToken();
                if (!token) {
                    throw new Error('No authentication token available');
                }
            } catch (tokenError) {
                console.error('Failed to get authentication token:', tokenError);
                throw new Error('Authentication token unavailable. Please log in again.');
            }

            const {data} =  await axios.get('/api/user', {
                headers: {Authorization: `Bearer ${token}`},
                timeout: 5000 // 5 second timeout
            });

            if(data.success && data){
                // Add null checks for role and recentSearchedCities
                const role = data.role || 'user'; // Default to 'user' if role is null/undefined
                const recentSearchedCities = data.recentSearchedCities || []; // Default to empty array
                const email = data.email || '';
                const username = data.username || 'User';
                const image = data.image || '';

                console.log('Backend user data received:', { role, email, username });

                // Check if user needs to select role (first time login or no role set)
                const selectedRole = localStorage.getItem('selectedRole');
                if (selectedRole && selectedRole !== role) {
                    console.log('Validating selected role:', selectedRole);
                    const isValid = await validateUserRole(selectedRole);
                    if (isValid) {
                        localStorage.removeItem('selectedRole');
                        hasSyncedEmailRef.current = false; // Allow sync again after role update
                        // Refetch user data after role update to get latest role
                        return fetchUser();
                    } else {
                        localStorage.removeItem('selectedRole');
                    }
                }

                // Show role selection modal for users who haven't chosen their acting role yet
                const hasSelectedRole = localStorage.getItem('roleSelected');
                const isFirstTimeUser = localStorage.getItem('isFirstTimeUser') === 'true';
                const pendingRoleSelection = localStorage.getItem('selectedRole');

                if (!hasSelectedRole && (isFirstTimeUser || pendingRoleSelection)) {
                    setShowRoleSelection(true);
                    localStorage.removeItem('isFirstTimeUser'); // Clean up
                } else if (hasSelectedRole) {
                    // User has already selected role, no automatic navigation
                    setShowRoleSelection(false);
                }

                // If backend user data is missing email but Clerk has it, sync it
                if (!email && !hasSyncedEmailRef.current && user?.emailAddresses?.[0]?.emailAddress) {
                    hasSyncedEmailRef.current = true;
                    try {
                        console.log('Syncing missing user data with Clerk...');
                        await axios.put('/api/user/update', {
                            email: user.emailAddresses[0].emailAddress,
                            username: user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : username,
                            image: user.imageUrl || image
                        }, {
                            headers: {Authorization: `Bearer ${token}`},
                            timeout: 10000
                        });

                        // Refetch user data after update
                        return fetchUser(retryCount);
                    } catch (updateError) {
                        console.error('Failed to sync user data:', updateError);
                        // Don't throw error, continue with available data
                    }
                }

                const ownerStatus = role === "hotelOwner";
                setIsOwner(ownerStatus);
                setSearchedCities(recentSearchedCities);

                // Store complete backend user data
                setBackendUser({
                    email,
                    username: data.displayName || username, // Use displayName from backend
                    image,
                    role,
                    recentSearchedCities,
                    displayName: data.displayName || username
                });

                // Persist to localStorage
                localStorage.setItem('isOwner', JSON.stringify(ownerStatus));
                localStorage.setItem('userRole', role);
                setIsOwnerLoading(false);

                console.log('User data fetched successfully. Role:', role, 'Is Owner:', ownerStatus);
            }else{
                throw new Error(data?.message || 'Failed to fetch user data');
            }
        } catch (error) {
            console.error('Error fetching user:', error);

            // Check if it's a network error or server error
            const isNetworkError = !error.response || error.code === 'NETWORK_ERROR' || error.message.includes('timeout');
            const isServerError = error.response && error.response.status >= 500;
            const isAuthError = error.response && error.response.status === 401;

            // Retry logic with exponential backoff (max 2 retries)
            if (retryCount < 2 && (isNetworkError || isServerError)) {
                const delays = [500, 1000]; // 500ms, 1s
                const delay = delays[retryCount] || 1000;
                console.log(`Retrying user fetch in ${delay}ms (attempt ${retryCount + 1}/2)`);
                setTimeout(() => {
                    fetchUser(retryCount + 1);
                }, delay);
            } else {
                // After all retries failed, set default state
                setIsOwner(false);
                localStorage.removeItem('isOwner');
                setIsOwnerLoading(false);

                // Provide more specific error messages
                if (isAuthError) {
                    toast.error('Authentication failed. Please log in again.');
                    // Clear all auth-related localStorage
                    localStorage.removeItem('userRole');
                    localStorage.removeItem('roleSelected');
                    localStorage.removeItem('selectedRole');
                } else if (error.response?.data?.message === "Failed to create user profile") {
                    toast.error('Account setup in progress. Please wait a moment and refresh the page.');
                } else if (error.response?.data?.message === "Not authenticated") {
                    toast.error('Please log in to continue.');
                } else if (error.message.includes('timeout')) {
                    toast.error('Connection timeout. Please check your internet connection and try again.');
                } else {
                    toast.error('Failed to verify user status. Please refresh the page.');
                }
            }
        }
    };

    // Clear owner state when user logs out
    const clearOwnerState = () => {
        setIsOwner(false);
        setIsOwnerLoading(false);
        setBackendUser(null);
        localStorage.removeItem('isOwner');
        localStorage.removeItem('userRole');
        localStorage.removeItem('selectedRole');
        localStorage.removeItem('accountType');
        localStorage.removeItem('roleSelected');
        console.log('Owner state cleared');
    };

    // Update clerk loaded state
    useEffect(() => {
        const loaded = userLoaded && authLoaded;
        setClerkLoaded(loaded);
        console.log('Clerk loaded state:', loaded);
    }, [userLoaded, authLoaded]);

    useEffect(()=>{
        if(clerkLoaded){
            if(user && getToken){
                console.log('User authenticated, fetching user data...');
                fetchUser();
            } else {
                // Clear state when no user or no token
                console.log('No user or token, clearing owner state');
                clearOwnerState();
            }
        } else {
            console.log('Clerk not loaded yet, waiting...');
        }
    },[clerkLoaded, user, getToken]);

    useEffect(()=>{
        fetchRooms();
    },[]);

    const triggerRoomRefresh = () => {
        setRefreshRooms(prev => !prev);
    };

const value = {
        currency, navigate, 
        user: backendUser || user || { username: 'Guest', email: '', role: 'user' }, 
        getToken, isOwner, setIsOwner, isOwnerLoading,
        axios, showHotelReg, setShowHotelReg, searchedCities, setSearchedCities,
        rooms, setRooms, toast, clearOwnerState, backendUser, fetchUser, validateUserRole,
        isAuthenticated: !!user, showRoleSelection, setShowRoleSelection, refreshRooms, triggerRoomRefresh,
        adminBookings, adminBookingsPagination, adminBookingsLoading, fetchAdminBookings, clerkLoaded,
        scrollToFeedbackAfterNav, setScrollToFeedbackAfterNav, scrollToAboutAfterNav, setScrollToAboutAfterNav,
        scrollToTopAfterNav, setScrollToTopAfterNav, approvedFeedbacksRefreshTrigger, setApprovedFeedbacksRefreshTrigger,
        // Add userData alias for backward compatibility
        userData: backendUser || user || { username: 'Guest', email: '', role: 'user' }
    };
    return (
        <AppContext.Provider value={value}>
            { children }
        </AppContext.Provider>
    );
};

export const useAppContext = () => useContext(AppContext);
