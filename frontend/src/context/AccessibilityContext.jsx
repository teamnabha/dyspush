import { createContext, useContext, useState, useEffect } from 'react';

const AccessibilityContext = createContext(null);

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};

export const AccessibilityProvider = ({ children }) => {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('accessibility');
    return saved ? JSON.parse(saved) : {
      dyslexicFont: false,
      textSize: 'normal', // 'normal', 'large', 'extra-large'
      textToSpeech: false,
      highContrast: false,
    };
  });

  useEffect(() => {
    localStorage.setItem('accessibility', JSON.stringify(settings));
    
    // Apply settings to body
    document.body.classList.toggle('dyslexic-font', settings.dyslexicFont);
    document.body.classList.toggle('large-text', settings.textSize === 'large');
    document.body.classList.toggle('extra-large-text', settings.textSize === 'extra-large');
    document.body.classList.toggle('high-contrast', settings.highContrast);
  }, [settings]);

  const toggleDyslexicFont = () => {
    setSettings(prev => ({ ...prev, dyslexicFont: !prev.dyslexicFont }));
  };

  const setTextSize = (size) => {
    setSettings(prev => ({ ...prev, textSize: size }));
  };

  const toggleTextToSpeech = () => {
    setSettings(prev => ({ ...prev, textToSpeech: !prev.textToSpeech }));
  };

  const toggleHighContrast = () => {
    setSettings(prev => ({ ...prev, highContrast: !prev.highContrast }));
  };

  const speak = (text) => {
    if (settings.textToSpeech && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const value = {
    settings,
    toggleDyslexicFont,
    setTextSize,
    toggleTextToSpeech,
    toggleHighContrast,
    speak,
    stopSpeaking,
  };

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export default AccessibilityContext;
