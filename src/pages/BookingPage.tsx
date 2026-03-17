import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { UserProfile, Booking } from '../types';
import { Calendar, Clock, MapPin, DollarSign, User } from 'lucide-react';

export default function BookingPage() {
  const { providerId } = useParams<{ providerId: string }>();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  
  const [provider, setProvider] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!providerId) return;
    
    const fetchProvider = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'users', providerId));
        if (docSnap.exists() && docSnap.data().role === 'provider') {
          setProvider(docSnap.data() as UserProfile);
        } else {
          alert("Provider not found");
          navigate('/dashboard');
        }
      } catch (error) {
        console.error("Error fetching provider:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProvider();
  }, [providerId, navigate]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !provider) return;
    
    if (!date || !time || !address) {
      alert("Please fill in all required fields");
      return;
    }
    
    try {
      setSubmitting(true);
      
      // Combine date and time
      const scheduledAt = new Date(`${date}T${time}`);
      
      const newBooking: Partial<Booking> = {
        clientId: user.uid,
        clientName: profile.displayName || user.email || 'Client',
        providerId: provider.uid,
        providerName: provider.displayName || 'Provider',
        serviceCategory: provider.providerProfile?.category || 'General',
        status: 'pending',
        scheduledAt,
        address,
        notes,
        estimatedPrice: provider.providerProfile?.hourlyRate || 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      await addDoc(collection(db, 'bookings'), newBooking);
      
      alert("Booking request sent successfully!");
      navigate('/bookings');
    } catch (error) {
      console.error("Error creating booking:", error);
      alert("Failed to create booking");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64">Loading...</div>;
  if (!provider) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Book a Service</h1>
        
        <div className="flex items-center p-4 bg-indigo-50 rounded-lg mb-8">
          <img 
            src={provider.photoURL || `https://ui-avatars.com/api/?name=${provider.displayName || 'Provider'}`} 
            alt={provider.displayName} 
            className="h-16 w-16 rounded-full object-cover border-2 border-white shadow-sm"
            referrerPolicy="no-referrer"
          />
          <div className="ml-4">
            <h2 className="text-lg font-bold text-gray-900">{provider.displayName}</h2>
            <p className="text-sm text-indigo-600 font-medium capitalize">{provider.providerProfile?.category}</p>
            <div className="flex items-center mt-1 text-sm text-gray-500">
              <DollarSign className="h-4 w-4 mr-1" />
              <span>{provider.providerProfile?.hourlyRate}/hr</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleBook} className="space-y-6">
          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700">
                Date
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="date"
                  name="date"
                  id="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
                />
              </div>
            </div>

            <div>
              <label htmlFor="time" className="block text-sm font-medium text-gray-700">
                Time
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Clock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="time"
                  name="time"
                  id="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                Service Address
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="address"
                  id="address"
                  required
                  placeholder="123 Main St, City, State, Zip"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                Additional Notes (Optional)
              </label>
              <div className="mt-1">
                <textarea
                  id="notes"
                  name="notes"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border border-gray-300 rounded-md p-2"
                  placeholder="Describe what you need help with..."
                />
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-gray-200">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                {submitting ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
