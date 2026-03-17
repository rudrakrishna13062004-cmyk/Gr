import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { ServiceCategory, UserProfile } from '../types';
import { Plus, Trash2, Edit } from 'lucide-react';

export default function AdminDashboard() {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCategoryName, setNewCategoryName] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const catSnap = await getDocs(collection(db, 'categories'));
        setCategories(catSnap.docs.map(d => ({ id: d.id, ...d.data() } as ServiceCategory)));
        
        const userSnap = await getDocs(collection(db, 'users'));
        setUsers(userSnap.docs.map(d => d.data() as UserProfile));
      } catch (error) {
        console.error("Error fetching admin data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    
    try {
      const newId = newCategoryName.toLowerCase().replace(/\s+/g, '-');
      const newCat: ServiceCategory = {
        id: newId,
        name: newCategoryName,
        isActive: true,
        description: 'A new service category'
      };
      
      await setDoc(doc(db, 'categories', newId), newCat);
      setCategories([...categories, newCat]);
      setNewCategoryName('');
    } catch (error) {
      console.error("Error adding category:", error);
      alert("Failed to add category");
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await deleteDoc(doc(db, 'categories', id));
      setCategories(categories.filter(c => c.id !== id));
    } catch (error) {
      console.error("Error deleting category:", error);
      alert("Failed to delete category");
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64">Loading...</div>;

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Manage platform settings, categories, and users.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Categories Management */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
            <h2 className="text-lg font-medium text-gray-900">Service Categories</h2>
          </div>
          <div className="p-6">
            <form onSubmit={handleAddCategory} className="flex gap-2 mb-6">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="New category name..."
                className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
              />
              <button
                type="submit"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add
              </button>
            </form>

            <ul className="divide-y divide-gray-100 border border-gray-100 rounded-md">
              {categories.map(cat => (
                <li key={cat.id} className="p-4 flex justify-between items-center hover:bg-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{cat.name}</p>
                    <p className="text-xs text-gray-500">{cat.isActive ? 'Active' : 'Inactive'}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="text-red-500 hover:text-red-700 p-2 rounded-md hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
              {categories.length === 0 && (
                <li className="p-4 text-center text-gray-500 text-sm">No categories found.</li>
              )}
            </ul>
          </div>
        </div>

        {/* Users Overview */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100">
            <h2 className="text-lg font-medium text-gray-900">Users Overview</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-3 gap-4 mb-6 text-center">
              <div className="bg-indigo-50 p-4 rounded-lg">
                <p className="text-2xl font-bold text-indigo-600">{users.length}</p>
                <p className="text-xs text-indigo-800 uppercase font-semibold tracking-wider">Total Users</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-2xl font-bold text-green-600">{users.filter(u => u.role === 'client').length}</p>
                <p className="text-xs text-green-800 uppercase font-semibold tracking-wider">Clients</p>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-2xl font-bold text-blue-600">{users.filter(u => u.role === 'provider').length}</p>
                <p className="text-xs text-blue-800 uppercase font-semibold tracking-wider">Providers</p>
              </div>
            </div>

            <ul className="divide-y divide-gray-100 border border-gray-100 rounded-md max-h-96 overflow-y-auto">
              {users.slice(0, 10).map(user => (
                <li key={user.uid} className="p-4 flex justify-between items-center hover:bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <img 
                      src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName || 'User'}`} 
                      alt="" 
                      className="h-8 w-8 rounded-full"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{user.displayName || user.email}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                    ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 
                      user.role === 'provider' ? 'bg-blue-100 text-blue-800' : 
                      'bg-green-100 text-green-800'}`}>
                    {user.role}
                  </span>
                </li>
              ))}
            </ul>
            {users.length > 10 && (
              <p className="text-center text-sm text-gray-500 mt-4">Showing 10 most recent users.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
