import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  Brain, 
  Mic, 
  BarChart3, 
  BookOpen, 
  Shield, 
  Users,
  CheckCircle,
  Star
} from 'lucide-react';

const Landing = () => {
  const [letterOffsets, setLetterOffsets] = useState({});

  // Animate letters to simulate dyslexic perception
  useEffect(() => {
    const letters = ['D', 'Y', 'S', 'L', 'E', 'X', 'I', 'A'];
    const interval = setInterval(() => {
      const newOffsets = {};
      letters.forEach((letter, index) => {
        newOffsets[index] = {
          x: (Math.random() - 0.5) * 4,
          y: (Math.random() - 0.5) * 3,
          rotate: (Math.random() - 0.5) * 5,
        };
      });
      setLetterOffsets(newOffsets);
    }, 150);

    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Analysis',
      description: 'Advanced machine learning algorithms analyze reading patterns, speech, and phonological awareness.'
    },
    {
      icon: Mic,
      title: 'Speech Assessment',
      description: 'Record and analyze reading aloud to evaluate fluency, pronunciation, and reading speed.'
    },
    {
      icon: BarChart3,
      title: 'Detailed Reports',
      description: 'Get comprehensive assessment reports with risk levels and personalized recommendations.'
    },
    {
      icon: BookOpen,
      title: 'Learning Activities',
      description: 'Access tailored exercises and activities to strengthen specific skill areas.'
    },
    {
      icon: Shield,
      title: 'Privacy First',
      description: 'Your data is encrypted and secure. We prioritize your privacy and confidentiality.'
    },
    {
      icon: Users,
      title: 'Multi-User Support',
      description: 'Dashboards for students, parents, teachers, and administrators to track progress.'
    }
  ];

  const steps = [
    { num: 1, title: 'Create Account', desc: 'Sign up as a student, parent, or teacher' },
    { num: 2, title: 'Take Assessment', desc: 'Complete interactive screening modules' },
    { num: 3, title: 'Get Results', desc: 'Receive detailed analysis and recommendations' },
    { num: 4, title: 'Start Learning', desc: 'Access personalized activities and track progress' }
  ];

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="absolute top-0 left-0 right-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-md">
              <span className="text-primary-600 font-bold text-lg">DS</span>
            </div>
            <span className="font-semibold text-white text-xl">DyslexiaScreen</span>
          </div>
          <div className="flex items-center space-x-4">
            <Link to="/help" className="text-white/90 hover:text-white transition-colors hidden sm:block">
              Help
            </Link>
            <Link 
              to="/login" 
              className="px-4 py-2 text-white/90 hover:text-white transition-colors"
            >
              Login
            </Link>
            <Link 
              to="/register" 
              className="px-5 py-2 bg-white text-primary-600 rounded-lg font-medium hover:bg-gray-100 transition-colors"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section with Animated Background */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-white/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          {/* Animated DYSLEXIA text */}
          <div className="mb-8">
            <h1 className="text-6xl md:text-8xl font-bold text-white mb-4 tracking-wider">
              {'DYSLEXIA'.split('').map((letter, index) => {
                const offset = letterOffsets[index] || { x: 0, y: 0, rotate: 0 };
                const isFlipped = letter === 'D' || letter === 'E';
                
                return (
                  <span
                    key={index}
                    className="inline-block transition-transform duration-150"
                    style={{
                      transform: `
                        translateX(${offset.x}px) 
                        translateY(${offset.y}px) 
                        rotate(${offset.rotate}deg)
                        ${isFlipped && Math.random() > 0.7 ? 'scaleX(-1)' : ''}
                      `,
                    }}
                  >
                    {letter}
                  </span>
                );
              })}
            </h1>
            <p className="text-white/60 text-sm tracking-widest uppercase">
              See letters move? This simulates dyslexic perception
            </p>
          </div>

          <h2 className="text-2xl md:text-4xl font-light text-white mb-6">
            AI-Powered Screening Platform
          </h2>
          
          <p className="text-lg md:text-xl text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed">
            Early detection through interactive assessments. Get personalized insights 
            and learning recommendations to support your journey.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              to="/register" 
              className="group px-8 py-4 bg-white text-primary-600 rounded-xl font-semibold text-lg hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl flex items-center space-x-2"
            >
              <span>Start Screening</span>
              <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
            </Link>
            <Link 
              to="/help" 
              className="px-8 py-4 border-2 border-white/30 text-white rounded-xl font-medium text-lg hover:bg-white/10 transition-colors"
            >
              Learn More
            </Link>
          </div>

          {/* Trust indicators */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-white/70">
            <div className="flex items-center space-x-2">
              <CheckCircle size={18} />
              <span>Research-Based</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield size={18} />
              <span>Privacy Protected</span>
            </div>
            <div className="flex items-center space-x-2">
              <Star size={18} />
              <span>Trusted by Educators</span>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2">
            <div className="w-1 h-2 bg-white/50 rounded-full"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Comprehensive Screening Platform
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our platform assesses key indicators of dyslexia through engaging, 
              research-based activities and advanced AI analysis.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={index}
                  className="p-6 rounded-xl bg-gray-50 hover:bg-white hover:shadow-lg transition-all duration-300 border border-transparent hover:border-gray-100"
                >
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="text-primary-600" size={24} />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              How It Works
            </h2>
            <p className="text-lg text-gray-600">
              Four simple steps to get started with your dyslexia screening
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="text-center relative">
                <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold shadow-lg">
                  {step.num}
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{step.title}</h3>
                <p className="text-gray-600 text-sm">{step.desc}</p>
                
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-primary-200 -translate-x-1/2"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Assessment Areas Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              What We Assess
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our comprehensive screening evaluates five key areas related to dyslexia
            </p>
          </div>

          <div className="grid md:grid-cols-5 gap-4">
            {[
              { name: 'Phonological Awareness', color: 'bg-blue-500', desc: 'Sound recognition & manipulation' },
              { name: 'Reading Fluency', color: 'bg-green-500', desc: 'Speed, accuracy & expression' },
              { name: 'Word Decoding', color: 'bg-purple-500', desc: 'Sounding out words' },
              { name: 'Spelling', color: 'bg-orange-500', desc: 'Pattern recognition' },
              { name: 'Pronunciation', color: 'bg-pink-500', desc: 'Speech clarity' }
            ].map((area, index) => (
              <div 
                key={index}
                className="p-5 rounded-xl bg-gray-50 hover:shadow-md transition-shadow text-center"
              >
                <div className={`w-3 h-3 ${area.color} rounded-full mx-auto mb-3`}></div>
                <h3 className="font-semibold text-gray-800 mb-1 text-sm">{area.name}</h3>
                <p className="text-xs text-gray-500">{area.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary-600 to-primary-700">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Begin?
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
            Start your screening today and take the first step towards understanding 
            and supporting dyslexia.
          </p>
          <Link 
            to="/register" 
            className="inline-flex items-center space-x-2 px-8 py-4 bg-white text-primary-600 rounded-xl font-semibold text-lg hover:bg-gray-100 transition-colors shadow-lg"
          >
            <span>Get Started Free</span>
            <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">DS</span>
                </div>
                <span className="font-semibold text-white">DyslexiaScreen</span>
              </div>
              <p className="text-sm">
                AI-powered dyslexia screening platform for early detection and personalized support.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Platform</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/register" className="hover:text-white transition-colors">Get Started</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
                <li><Link to="/help" className="hover:text-white transition-colors">Help Center</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/help" className="hover:text-white transition-colors">What is Dyslexia?</Link></li>
                <li><Link to="/help" className="hover:text-white transition-colors">FAQ</Link></li>
                <li><Link to="/help" className="hover:text-white transition-colors">Contact Us</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Disclaimer</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; {new Date().getFullYear()} DyslexiaScreen. All rights reserved.</p>
            <p className="mt-2 text-xs text-gray-500">
              This is a screening tool, not a diagnostic instrument. Consult a qualified professional for diagnosis.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
