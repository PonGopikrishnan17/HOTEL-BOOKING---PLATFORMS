import { useAppContext } from '../context/AppContext';
import { useUser } from '@clerk/clerk-react';

const UserInfo = () => {
    const { backendUser, isOwnerLoading } = useAppContext();
    const { user: clerkUser } = useUser();

    if (isOwnerLoading) {
        return (
            <div className="p-4 bg-gray-100 rounded-lg">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
            </div>
        );
    }

    return (
        <div className="p-4 bg-gray-100 rounded-lg">
            <h3 className="text-lg font-semibold mb-4">User Information</h3>
            
            <div className="space-y-3">
                <div>
                    <h4 className="font-medium text-gray-700">From Backend Database:</h4>
                    <div className="ml-4 text-sm">
                        <p><span className="font-medium">Email:</span> {backendUser?.email || 'Not available'}</p>
                        <p><span className="font-medium">Username:</span> {backendUser?.username || 'Not available'}</p>
                        <p><span className="font-medium">Role:</span> {backendUser?.role || 'Not available'}</p>
                        <p><span className="font-medium">Image:</span> {backendUser?.image ? 'Available' : 'Not available'}</p>
                    </div>
                </div>
                
                <div>
                    <h4 className="font-medium text-gray-700">From Clerk (for comparison):</h4>
                    <div className="ml-4 text-sm">
                        <p><span className="font-medium">Email:</span> {clerkUser?.emailAddresses?.[0]?.emailAddress || 'Not available'}</p>
                        <p><span className="font-medium">Name:</span> {clerkUser?.firstName && clerkUser?.lastName ? `${clerkUser.firstName} ${clerkUser.lastName}` : 'Not available'}</p>
                        <p><span className="font-medium">Image:</span> {clerkUser?.imageUrl ? 'Available' : 'Not available'}</p>
                    </div>
                </div>
            </div>
            
            {(!backendUser?.email && clerkUser?.emailAddresses?.[0]?.emailAddress) && (
                <div className="mt-4 p-3 bg-yellow-100 border border-yellow-400 rounded">
                    <p className="text-yellow-800 text-sm">
                        ⚠️ Email missing in backend database. The system will attempt to sync it automatically.
                    </p>
                </div>
            )}
        </div>
    );
};

export default UserInfo;