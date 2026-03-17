import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { Booking } from '../types';
import { format } from 'date-fns';
import { Calendar, Clock, MapPin, CheckCircle, XCircle } from 'lucide-react';

export default function ClientBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchBookings = async () => {
      try {
        const q = query(collection(db, 'bookings'), where('clientId', '==', user.uid));
        const snap = await getDocs(q);
        const bks = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
        
        // Sort by scheduledAt descending
        bks.sort((a, b) => b.scheduledAt.toMillis() - a.scheduledAt.toMillis());
        setBookings(bks);
      } catch (error) {
        console.error("Error fetching bookings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [user]);

  const getStatusColor = (status: Booking['status']) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-indigo-100 text-indigo-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64">Loading...</div>;

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
        <p className="text-gray-500 mt-1">View and manage your service requests</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {bookings.map(booking => (
            <div key={booking.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex flex-col sm:flex-row justify-between">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-medium text-gray-900">{booking.serviceCategory}</h3>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusColor(booking.status)}`}>
                      {booking.status.replace('_', ' ')}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-500 mb-4">Provider: {booking.providerName || 'Unknown Provider'}</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                      {format(booking.scheduledAt.toDate(), 'MMM d, yyyy')}
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-2 text-gray-400" />
                      {format(booking.scheduledAt.toDate(), 'h:mm a')}
                    </div>
                    <div className="flex items-center sm:col-span-2">
                      <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                      {booking.address || 'No address provided'}
                    </div>
                  </div>
                  
                  {booking.notes && (
                    <div className="mt-4 text-sm text-gray-600 bg-gray-50 p-3 rounded-md border border-gray-100">
                      <span className="font-medium">Notes:</span> {booking.notes}
                    </div>
                  )}
                </div>
                
                <div className="mt-6 sm:mt-0 sm:ml-6 flex flex-col justify-center space-y-2">
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Estimated Price</p>
                    <p className="text-xl font-bold text-gray-900">${booking.estimatedPrice}/hr</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {bookings.length === 0 && (
            <div className="p-12 text-center text-gray-500">
              You haven't booked any services yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
