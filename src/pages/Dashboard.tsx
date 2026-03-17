import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { UserProfile, ServiceCategory } from '../types';
import { Search, Star, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string;
    email: string;
    emailVerified: boolean;
    isAnonymous: boolean;
    tenantId: string;
    providerInfo: {
      providerId: string;
      displayName: string;
      email: string;
      photoUrl: string;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || '',
      email: auth.currentUser?.email || '',
      emailVerified: auth.currentUser?.emailVerified || false,
      isAnonymous: auth.currentUser?.isAnonymous || false,
      tenantId: auth.currentUser?.tenantId || '',
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId || '',
        displayName: provider.displayName || '',
        email: provider.email || '',
        photoUrl: provider.photoURL || ''
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default function Dashboard() {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [providers, setProviders] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch categories
        let catSnap;
        try {
          catSnap = await getDocs(collection(db, 'categories'));
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'categories');
          return;
        }
        const cats = catSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServiceCategory));
        setCategories(cats);

        // Fetch providers
        const q = query(collection(db, 'users'), where('role', '==', 'provider'));
        let provSnap;
        try {
          provSnap = await getDocs(q);
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'users');
          return;
        }
        const provs = provSnap.docs.map(doc => doc.data() as UserProfile);
        setProviders(provs);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredProviders = providers.filter(p => 
    p.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.providerProfile?.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Search Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Find a Professional</h1>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="Search for services or professionals..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Categories */}
      {!searchTerm && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Categories</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.map(category => (
              <div key={category.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 text-center hover:shadow-md transition-shadow cursor-pointer">
                <div className="mx-auto h-12 w-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-3">
                  {/* Icon placeholder */}
                  <span className="text-xl font-bold">{category.name.charAt(0)}</span>
                </div>
                <h3 className="text-sm font-medium text-gray-900">{category.name}</h3>
              </div>
            ))}
            {categories.length === 0 && (
              <div className="col-span-full text-center text-gray-500 py-4">
                No categories found. Admin needs to add some.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Providers List */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          {searchTerm ? 'Search Results' : 'Featured Professionals'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProviders.map(provider => (
            <div key={provider.uid} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              <div className="p-6 flex-1">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <img 
                      src={provider.photoURL || `https://ui-avatars.com/api/?name=${provider.displayName || 'Provider'}`} 
                      alt={provider.displayName} 
                      className="h-12 w-12 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{provider.displayName || 'Unnamed Provider'}</h3>
                      <p className="text-sm text-indigo-600 font-medium capitalize">{provider.providerProfile?.category}</p>
                    </div>
                  </div>
                  {provider.providerProfile?.isVerified && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Verified
                    </span>
                  )}
                </div>
                
                <div className="mt-4 flex items-center text-sm text-gray-500">
                  <Star className="h-4 w-4 text-yellow-400 mr-1" />
                  <span className="font-medium text-gray-900 mr-1">{provider.providerProfile?.rating || 'New'}</span>
                  <span>({provider.providerProfile?.reviewCount || 0} reviews)</span>
                </div>
                
                <div className="mt-2 flex items-center text-sm text-gray-500">
                  <MapPin className="h-4 w-4 mr-1" />
                  <span>{provider.providerProfile?.location || 'Location not specified'}</span>
                </div>
                
                <div className="mt-4">
                  <div className="flex flex-wrap gap-2">
                    {provider.providerProfile?.skills?.slice(0, 3).map((skill, idx) => (
                      <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                        {skill}
                      </span>
                    ))}
                    {(provider.providerProfile?.skills?.length || 0) > 3 && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                        +{(provider.providerProfile?.skills?.length || 0) - 3} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                <div className="text-lg font-bold text-gray-900">
                  ${provider.providerProfile?.hourlyRate}<span className="text-sm font-normal text-gray-500">/hr</span>
                </div>
                <Link 
                  to={`/book/${provider.uid}`}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  Book Now
                </Link>
              </div>
            </div>
          ))}
          {filteredProviders.length === 0 && (
            <div className="col-span-full text-center text-gray-500 py-12 bg-white rounded-xl border border-gray-100">
              No professionals found matching your criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
