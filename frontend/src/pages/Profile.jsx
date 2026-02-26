import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { 
  User, 
  Mail, 
  Calendar,
  GraduationCap,
  Save,
  Type,
  Volume2,
  VolumeX,
  Eye
} from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const { settings, toggleDyslexicFont, setTextSize, toggleTextToSpeech, toggleHighContrast } = useAccessibility();
  
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    age: user?.age || '',
    grade: user?.grade || ''
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await updateUser({
        full_name: formData.full_name,
        age: formData.age ? parseInt(formData.age) : null,
        grade: formData.grade || null
      });
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Profile Settings</h1>

      {/* User Info Card */}
      <div className="card">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
            <User size={32} className="text-primary-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">{user?.full_name}</h2>
            <p className="text-gray-500 capitalize">{user?.role} Account</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                className="input pl-12"
                required
              />
            </div>
          </div>

          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="email"
                value={user?.email}
                className="input pl-12 bg-gray-50"
                disabled
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
          </div>

          {user?.role === 'student' && (
            <>
              <div>
                <label className="label">Age</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    className="input pl-12"
                    min="4"
                    max="100"
                  />
                </div>
              </div>

              <div>
                <label className="label">Grade/Class</label>
                <div className="relative">
                  <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    name="grade"
                    value={formData.grade}
                    onChange={handleChange}
                    className="input pl-12"
                    placeholder="e.g., 3rd Grade"
                  />
                </div>
              </div>
            </>
          )}

          <button 
            type="submit" 
            disabled={saving}
            className="btn btn-primary flex items-center space-x-2"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Save size={18} />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Accessibility Settings */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Accessibility Settings</h2>
        
        <div className="space-y-4">
          {/* Dyslexic Font Toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Type size={20} className="text-gray-500" />
              <div>
                <p className="font-medium text-gray-800">Dyslexia-Friendly Font</p>
                <p className="text-sm text-gray-500">Use OpenDyslexic font for better readability</p>
              </div>
            </div>
            <button
              onClick={toggleDyslexicFont}
              className={`w-14 h-7 rounded-full transition-colors ${
                settings.dyslexicFont ? 'bg-primary-600' : 'bg-gray-300'
              }`}
            >
              <div className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${
                settings.dyslexicFont ? 'translate-x-7' : 'translate-x-0.5'
              }`} />
            </button>
          </div>

          {/* Text Size */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3 mb-3">
              <Type size={20} className="text-gray-500" />
              <div>
                <p className="font-medium text-gray-800">Text Size</p>
                <p className="text-sm text-gray-500">Adjust the text size for better visibility</p>
              </div>
            </div>
            <div className="flex space-x-2">
              {[
                { value: 'normal', label: 'Normal', size: 'A' },
                { value: 'large', label: 'Large', size: 'A+' },
                { value: 'extra-large', label: 'Extra Large', size: 'A++' }
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setTextSize(option.value)}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
                    settings.textSize === option.value
                      ? 'bg-primary-600 text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-100 border'
                  }`}
                >
                  <span className="block text-lg">{option.size}</span>
                  <span className="block text-xs mt-1">{option.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Text to Speech */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              {settings.textToSpeech ? (
                <Volume2 size={20} className="text-gray-500" />
              ) : (
                <VolumeX size={20} className="text-gray-500" />
              )}
              <div>
                <p className="font-medium text-gray-800">Text-to-Speech</p>
                <p className="text-sm text-gray-500">Read text aloud when enabled</p>
              </div>
            </div>
            <button
              onClick={toggleTextToSpeech}
              className={`w-14 h-7 rounded-full transition-colors ${
                settings.textToSpeech ? 'bg-primary-600' : 'bg-gray-300'
              }`}
            >
              <div className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${
                settings.textToSpeech ? 'translate-x-7' : 'translate-x-0.5'
              }`} />
            </button>
          </div>

          {/* High Contrast */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Eye size={20} className="text-gray-500" />
              <div>
                <p className="font-medium text-gray-800">High Contrast</p>
                <p className="text-sm text-gray-500">Increase contrast for better visibility</p>
              </div>
            </div>
            <button
              onClick={toggleHighContrast}
              className={`w-14 h-7 rounded-full transition-colors ${
                settings.highContrast ? 'bg-primary-600' : 'bg-gray-300'
              }`}
            >
              <div className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${
                settings.highContrast ? 'translate-x-7' : 'translate-x-0.5'
              }`} />
            </button>
          </div>
        </div>
      </div>

      {/* Account Info */}
      <div className="card bg-gray-50">
        <h3 className="font-medium text-gray-800 mb-2">Account Information</h3>
        <div className="text-sm text-gray-600 space-y-1">
          <p>Account Type: <span className="capitalize font-medium">{user?.role}</span></p>
          <p>Member Since: {new Date(user?.created_at).toLocaleDateString()}</p>
          <p>Account Status: <span className="text-green-600 font-medium">Active</span></p>
        </div>
      </div>
    </div>
  );
};

export default Profile;
