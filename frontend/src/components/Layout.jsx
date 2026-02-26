import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { 
  Home, 
  ClipboardList, 
  BookOpen, 
  TrendingUp, 
  HelpCircle, 
  User, 
  LogOut, 
  Menu, 
  X,
  Settings,
  Type,
  Volume2,
  VolumeX,
  Sun,
  Moon
} from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const { settings, toggleDyslexicFont, setTextSize, toggleTextToSpeech } = useAccessibility();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [accessibilityOpen, setAccessibilityOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Assessment', href: '/assessment', icon: ClipboardList },
    { name: 'Learning', href: '/learning', icon: BookOpen },
    { name: 'Progress', href: '/progress', icon: TrendingUp },
    { name: 'Help', href: '/help', icon: HelpCircle },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-50 h-full w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-4 border-b">
            <Link to="/dashboard" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">DS</span>
              </div>
              <span className="font-semibold text-gray-800">DyslexiaScreen</span>
            </Link>
            <button 
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={20} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors
                    ${isActive(item.href) 
                      ? 'bg-primary-50 text-primary-700 font-medium' 
                      : 'text-gray-600 hover:bg-gray-100'
                    }
                  `}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon size={20} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User section */}
          <div className="p-4 border-t">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                <User size={20} className="text-primary-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{user?.full_name}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
              </div>
            </div>
            <div className="space-y-1">
              <Link
                to="/profile"
                className="flex items-center space-x-3 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                onClick={() => setSidebarOpen(false)}
              >
                <Settings size={18} />
                <span className="text-sm">Settings</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-3 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg w-full"
              >
                <LogOut size={18} />
                <span className="text-sm">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white border-b px-4 py-3">
          <div className="flex items-center justify-between">
            <button 
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>

            <div className="flex-1 lg:flex-none" />

            {/* Accessibility controls */}
            <div className="relative">
              <button
                onClick={() => setAccessibilityOpen(!accessibilityOpen)}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <Settings size={18} />
                <span className="hidden sm:inline text-sm">Accessibility</span>
              </button>

              {accessibilityOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-lg border p-4 z-50">
                  <h3 className="font-medium text-gray-800 mb-3">Accessibility Options</h3>
                  
                  {/* Dyslexic Font Toggle */}
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center space-x-2">
                      <Type size={18} className="text-gray-500" />
                      <span className="text-sm">Dyslexia-friendly font</span>
                    </div>
                    <button
                      onClick={toggleDyslexicFont}
                      className={`w-12 h-6 rounded-full transition-colors ${
                        settings.dyslexicFont ? 'bg-primary-600' : 'bg-gray-300'
                      }`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                        settings.dyslexicFont ? 'translate-x-6' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </div>

                  {/* Text Size */}
                  <div className="py-2">
                    <div className="flex items-center space-x-2 mb-2">
                      <Type size={18} className="text-gray-500" />
                      <span className="text-sm">Text size</span>
                    </div>
                    <div className="flex space-x-2">
                      {['normal', 'large', 'extra-large'].map((size) => (
                        <button
                          key={size}
                          onClick={() => setTextSize(size)}
                          className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
                            settings.textSize === size
                              ? 'bg-primary-600 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {size === 'normal' ? 'A' : size === 'large' ? 'A+' : 'A++'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Text to Speech */}
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center space-x-2">
                      {settings.textToSpeech ? (
                        <Volume2 size={18} className="text-gray-500" />
                      ) : (
                        <VolumeX size={18} className="text-gray-500" />
                      )}
                      <span className="text-sm">Text-to-speech</span>
                    </div>
                    <button
                      onClick={toggleTextToSpeech}
                      className={`w-12 h-6 rounded-full transition-colors ${
                        settings.textToSpeech ? 'bg-primary-600' : 'bg-gray-300'
                      }`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                        settings.textToSpeech ? 'translate-x-6' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Click outside to close accessibility menu */}
      {accessibilityOpen && (
        <div 
          className="fixed inset-0 z-40"
          onClick={() => setAccessibilityOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;
