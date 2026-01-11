import { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  Mail,
  Phone,
  Calendar,
  MapPin,
  LogOut,
  Edit3,
  Check,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  address: string;
  city: string;
  country: string;
  bio: string;
  occupation: string;
  profileImage?: string;
}

const initialProfile: UserProfile = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  address: '',
  city: '',
  country: '',
  bio: '',
  occupation: '',
};

export default function Profile() {
  const { currentUser, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editForm, setEditForm] = useState<UserProfile>(initialProfile);

  useEffect(() => {
    if (currentUser) {
      loadUserProfile();
    }
  }, [currentUser]);

  const loadUserProfile = async () => {
    if (!currentUser) return;

    try {
      const userDocRef = doc(db, 'users', currentUser.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const data = userDoc.data() as UserProfile;
        setEditForm({...initialProfile, ...data, email: currentUser.email || ''});
        setProfileImage(data.profileImage || null);
      } else {
        setEditForm({...initialProfile, email: currentUser.email || ''});
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Failed to load profile data');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !currentUser) return;
    
    const file = e.target.files[0];
    
    // Check file size (limit to 1MB)
    if (file.size > 1024 * 1024) {
      toast.error('Image size should be less than 1MB');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    const reader = new FileReader();

    reader.onloadend = async () => {
      try {
        const imageData = reader.result as string;
        
        // Compress image if needed by resizing
        const img = new Image();
        img.src = imageData;
        
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          const MAX_SIZE = 200;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width;
              width = MAX_SIZE;
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height;
              height = MAX_SIZE;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          const compressedImage = canvas.toDataURL('image/jpeg', 0.7);
          setProfileImage(compressedImage);
          
          try {
            const userDocRef = doc(db, 'users', currentUser.uid);
            await setDoc(userDocRef, {
              profileImage: compressedImage,
              updatedAt: new Date(),
            }, { merge: true });
            
            toast.success('Profile picture updated');
          } catch (error) {
            console.error('Error uploading profile picture:', error);
            toast.error('Failed to update profile picture');
          }
        };
      } catch (error) {
        console.error('Error processing image:', error);
        toast.error('Failed to process image');
      }
    };

    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!currentUser) return;

    try {
      setLoading(true);
      const userDocRef = doc(db, 'users', currentUser.uid);
      
      await setDoc(userDocRef, {
        ...editForm,
        profileImage,
        updatedAt: new Date(),
      }, { merge: true });

      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Please sign in to view your profile</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Clean Header */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
        {/* Blue Top Bar */}
        <div className="h-32 bg-gradient-to-r from-blue-500 to-blue-600" />
        
        {/* Profile Content */}
        <div className="px-6 pb-6">
          {/* Profile Image - Overlapping */}
          <div className="flex items-start justify-between -mt-16 mb-4">
            <div className="relative group">
              <div className="w-32 h-32 rounded-full bg-white dark:bg-gray-700 p-1 shadow-xl">
                <div className="w-full h-full rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center overflow-hidden">
                  {profileImage ? (
                    <img 
                      src={profileImage} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-bold text-gray-400">
                      {editForm.firstName?.[0] || currentUser.email?.[0].toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-1 right-1 bg-blue-500 text-white rounded-full p-2 shadow-lg hover:bg-blue-600 transition-colors"
              >
                <Camera className="w-4 h-4" />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
            </div>

            {/* Edit Button */}
            {isEditing ? (
              <div className="flex gap-2 mt-4">
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  Save
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    loadUserProfile();
                  }}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
              >
                <Edit3 className="w-4 h-4" />
                Edit Profile
              </button>
            )}
          </div>

          {/* Name and Bio */}
          <div className="mb-6">
            {isEditing ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={editForm.firstName}
                    onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                    className="input text-lg font-semibold"
                    placeholder="First Name"
                  />
                  <input
                    type="text"
                    value={editForm.lastName}
                    onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                    className="input text-lg font-semibold"
                    placeholder="Last Name"
                  />
                </div>
                <input
                  type="text"
                  value={editForm.occupation}
                  onChange={(e) => setEditForm({ ...editForm, occupation: e.target.value })}
                  className="input w-full"
                  placeholder="Occupation"
                />
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  className="input w-full min-h-[80px] resize-none"
                  placeholder="Bio"
                />
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {editForm.firstName && editForm.lastName 
                    ? `${editForm.firstName} ${editForm.lastName}`
                    : 'Add your name'
                  }
                </h1>
                {editForm.occupation && (
                  <p className="text-gray-600 dark:text-gray-400 mb-2">{editForm.occupation}</p>
                )}
                {editForm.bio && (
                  <p className="text-gray-700 dark:text-gray-300 text-sm">{editForm.bio}</p>
                )}
              </>
            )}
          </div>

          {/* Divider */}
          <div className="border-t border-gray-200 dark:border-gray-700 my-6" />

          {/* Information Fields */}
          <div className="space-y-4">
            {isEditing ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email
                  </label>
                  <div className="input bg-gray-50 dark:bg-gray-900 cursor-not-allowed">
                    {editForm.email}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="input w-full"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={editForm.dateOfBirth}
                    onChange={(e) => setEditForm({ ...editForm, dateOfBirth: e.target.value })}
                    className="input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={editForm.city}
                    onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                    className="input w-full"
                    placeholder="Your city"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    value={editForm.address}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                    className="input w-full"
                    placeholder="Street address"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InfoItem icon={Mail} label="Email" value={editForm.email} />
                <InfoItem icon={Phone} label="Phone" value={editForm.phone || 'Not set'} />
                <InfoItem icon={Calendar} label="Date of Birth" value={editForm.dateOfBirth || 'Not set'} />
                <InfoItem icon={MapPin} label="City" value={editForm.city || 'Not set'} />
                <div className="md:col-span-2">
                  <InfoItem icon={MapPin} label="Address" value={editForm.address || 'Not set'} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Logout Button */}
      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={logout}
        className="w-full mt-6 flex items-center justify-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-xl transition-all font-medium"
      >
        <LogOut className="w-5 h-5" />
        <span>Log Out</span>
      </motion.button>
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50">
      <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
        <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
        <p className="font-medium text-gray-900 dark:text-white truncate text-sm">{value}</p>
      </div>
    </div>
  );
}
