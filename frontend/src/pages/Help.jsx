import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supportAPI } from '../services/api';
import { 
  HelpCircle, 
  BookOpen, 
  MessageCircle,
  ChevronDown,
  ChevronUp,
  Send,
  Info,
  FileText,
  Users,
  ArrowLeft,
  CheckCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Help = () => {
  const { isAuthenticated } = useAuth();
  const [faq, setFaq] = useState([]);
  const [info, setInfo] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('about');
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [faqRes, infoRes] = await Promise.all([
        supportAPI.getFAQ(),
        supportAPI.getInfo()
      ]);
      setFaq(faqRes.data);
      setInfo(infoRes.data);
    } catch (err) {
      console.error('Failed to fetch help data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await supportAPI.submitContact(contactForm);
      toast.success('Message sent successfully!');
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error('Failed to send message');
    } finally {
      setSubmitting(false);
    }
  };

  const tabs = [
    { id: 'about', label: 'About Dyslexia', icon: BookOpen },
    { id: 'how', label: 'How It Works', icon: Info },
    { id: 'faq', label: 'FAQ', icon: HelpCircle },
    { id: 'contact', label: 'Contact', icon: MessageCircle }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className={isAuthenticated ? '' : 'min-h-screen bg-gray-50'}>
      {/* Header for non-authenticated users */}
      {!isAuthenticated && (
        <nav className="bg-white border-b px-6 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">DS</span>
              </div>
              <span className="font-semibold text-gray-800 text-xl">DyslexiaScreen</span>
            </Link>
            <div className="flex items-center space-x-4">
              <Link to="/login" className="text-gray-600 hover:text-gray-800">Login</Link>
              <Link to="/register" className="btn btn-primary">Sign Up</Link>
            </div>
          </div>
        </nav>
      )}

      <div className={`${isAuthenticated ? '' : 'max-w-6xl mx-auto px-4 py-8'}`}>
        {/* Back link for non-authenticated */}
        {!isAuthenticated && (
          <Link to="/" className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-800 mb-6">
            <ArrowLeft size={18} />
            <span>Back to Home</span>
          </Link>
        )}

        <h1 className="text-2xl font-bold text-gray-800 mb-6">Help & Support</h1>

        {/* Tabs */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 mb-6 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="card">
          {/* About Dyslexia */}
          {activeTab === 'about' && info.what_is_dyslexia && (
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                {info.what_is_dyslexia.title}
              </h2>
              <div className="prose max-w-none text-gray-700 whitespace-pre-line leading-relaxed">
                {info.what_is_dyslexia.content}
              </div>
            </div>
          )}

          {/* How It Works */}
          {activeTab === 'how' && info.how_screening_works && (
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                {info.how_screening_works.title}
              </h2>
              <div className="prose max-w-none text-gray-700 whitespace-pre-line leading-relaxed">
                {info.how_screening_works.content}
              </div>
              
              {!isAuthenticated && (
                <div className="mt-8 p-6 bg-primary-50 rounded-lg text-center">
                  <p className="text-gray-700 mb-4">Ready to start your screening?</p>
                  <Link to="/register" className="btn btn-primary">
                    Get Started Free
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* FAQ */}
          {activeTab === 'faq' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {faq.map((item) => (
                  <div 
                    key={item.id}
                    className="border rounded-lg overflow-hidden"
                  >
                    <button
                      onClick={() => setExpandedFaq(expandedFaq === item.id ? null : item.id)}
                      className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                    >
                      <span className="font-medium text-gray-800">{item.question}</span>
                      {expandedFaq === item.id ? (
                        <ChevronUp size={20} className="text-gray-500 flex-shrink-0" />
                      ) : (
                        <ChevronDown size={20} className="text-gray-500 flex-shrink-0" />
                      )}
                    </button>
                    {expandedFaq === item.id && (
                      <div className="px-4 pb-4 text-gray-600 leading-relaxed">
                        {item.answer}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Contact Form */}
          {activeTab === 'contact' && (
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Contact Us</h2>
              <p className="text-gray-600 mb-6">
                Have a question or need assistance? Send us a message and we'll get back to you as soon as possible.
              </p>

              <form onSubmit={handleContactSubmit} className="space-y-4 max-w-lg">
                <div>
                  <label className="label">Your Name</label>
                  <input
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm(prev => ({ ...prev, name: e.target.value }))}
                    className="input"
                    required
                  />
                </div>

                <div>
                  <label className="label">Email Address</label>
                  <input
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                    className="input"
                    required
                  />
                </div>

                <div>
                  <label className="label">Subject</label>
                  <input
                    type="text"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm(prev => ({ ...prev, subject: e.target.value }))}
                    className="input"
                    required
                  />
                </div>

                <div>
                  <label className="label">Message</label>
                  <textarea
                    value={contactForm.message}
                    onChange={(e) => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                    className="input min-h-[120px]"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={submitting}
                  className="btn btn-primary flex items-center space-x-2"
                >
                  {submitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send size={18} />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Getting Help Section */}
        {info.getting_help && (
          <div className="card mt-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              {info.getting_help.title}
            </h2>
            <div className="prose max-w-none text-gray-700 whitespace-pre-line leading-relaxed">
              {info.getting_help.content}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Help;
