import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { assessmentAPI } from '../services/api';
import { 
  Mic, 
  MicOff, 
  Play, 
  Square, 
  ChevronRight,
  ChevronLeft,
  Volume2,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const Assessment = () => {
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState(null);
  const [currentModule, setCurrentModule] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Module-specific state
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [startTime, setStartTime] = useState(null);
  
  // Audio recording state
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [readingPassage, setReadingPassage] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const modules = [
    { id: 'phonological', name: 'Phonological Awareness', type: 'quiz', icon: '🔤' },
    { id: 'word_decoding', name: 'Word Decoding', type: 'quiz', icon: '📖' },
    { id: 'spelling', name: 'Spelling Patterns', type: 'quiz', icon: '✏️' },
    { id: 'reading_fluency', name: 'Reading Fluency', type: 'audio', icon: '🎤' },
    { id: 'pronunciation', name: 'Pronunciation', type: 'audio', icon: '🗣️' }
  ];

  useEffect(() => {
    initAssessment();
  }, []);

  useEffect(() => {
    if (assessment) {
      loadModuleContent();
    }
  }, [currentModule, assessment]);

  const initAssessment = async () => {
    try {
      // Check for existing incomplete assessment
      let response = await assessmentAPI.getCurrent();
      
      if (response.data) {
        setAssessment(response.data);
      } else {
        // Start new assessment
        response = await assessmentAPI.start();
        setAssessment(response.data);
      }
    } catch (err) {
      toast.error('Failed to initialize assessment');
    } finally {
      setLoading(false);
    }
  };

  const loadModuleContent = async () => {
    const module = modules[currentModule];
    setQuestions([]);
    setCurrentQuestion(0);
    setAnswers([]);
    setStartTime(Date.now());
    setAudioBlob(null);

    try {
      if (module.type === 'quiz') {
        let response;
        switch (module.id) {
          case 'phonological':
            response = await assessmentAPI.getPhonologicalQuestions();
            break;
          case 'word_decoding':
            response = await assessmentAPI.getWordDecodingQuestions();
            break;
          case 'spelling':
            response = await assessmentAPI.getSpellingQuestions();
            break;
        }
        setQuestions(response.data);
      } else if (module.id === 'reading_fluency') {
        const response = await assessmentAPI.getReadingPassage();
        setReadingPassage(response.data);
      } else if (module.id === 'pronunciation') {
        const response = await assessmentAPI.getPronunciationWords();
        setQuestions(response.data);
      }
    } catch (err) {
      console.error('Failed to load module content:', err);
    }
  };

  const handleAnswer = (questionId, answer) => {
    setAnswers(prev => {
      const existing = prev.findIndex(a => a.question_id === questionId);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { question_id: questionId, answer };
        return updated;
      }
      return [...prev, { question_id: questionId, answer }];
    });
  };

  const submitQuizModule = async () => {
    const module = modules[currentModule];
    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    
    setSubmitting(true);
    try {
      const data = {
        assessment_id: assessment.id,
        module_type: module.id,
        answers,
        time_taken: timeTaken
      };

      let response;
      switch (module.id) {
        case 'phonological':
          response = await assessmentAPI.submitPhonological(assessment.id, data);
          break;
        case 'word_decoding':
          response = await assessmentAPI.submitWordDecoding(assessment.id, data);
          break;
        case 'spelling':
          response = await assessmentAPI.submitSpelling(assessment.id, data);
          break;
      }

      toast.success(`${module.name} completed! Score: ${response.data.score}%`);
      moveToNextModule();
    } catch (err) {
      toast.error('Failed to submit answers');
    } finally {
      setSubmitting(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      toast.success('Recording started');
    } catch (err) {
      toast.error('Could not access microphone');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.success('Recording stopped');
    }
  };

  const submitAudioModule = async () => {
    if (!audioBlob) {
      toast.error('Please record audio first');
      return;
    }

    const module = modules[currentModule];
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');
      formData.append('module_type', module.id);
      
      if (module.id === 'reading_fluency' && readingPassage) {
        formData.append('expected_text', readingPassage.text);
      }

      const response = await assessmentAPI.uploadAudio(assessment.id, formData);
      toast.success(`${module.name} completed! Score: ${response.data.score.toFixed(1)}%`);
      moveToNextModule();
    } catch (err) {
      toast.error('Failed to submit recording');
    } finally {
      setSubmitting(false);
    }
  };

  const moveToNextModule = () => {
    if (currentModule < modules.length - 1) {
      setCurrentModule(prev => prev + 1);
    } else {
      completeAssessment();
    }
  };

  const completeAssessment = async () => {
    setSubmitting(true);
    try {
      await assessmentAPI.complete(assessment.id);
      toast.success('Assessment completed!');
      navigate(`/results/${assessment.id}`);
    } catch (err) {
      toast.error('Failed to complete assessment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const currentModuleData = modules[currentModule];
  const progress = ((currentModule) / modules.length) * 100;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold text-gray-800">Dyslexia Screening</h1>
          <span className="text-sm text-gray-500">
            Module {currentModule + 1} of {modules.length}
          </span>
        </div>
        <div className="progress-bar">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Module Steps */}
      <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2">
        {modules.map((module, index) => (
          <div 
            key={module.id}
            className={`flex items-center ${index < modules.length - 1 ? 'flex-1' : ''}`}
          >
            <div className={`
              flex items-center justify-center w-10 h-10 rounded-full text-lg
              ${index < currentModule ? 'bg-green-500 text-white' :
                index === currentModule ? 'bg-primary-600 text-white' :
                'bg-gray-200 text-gray-500'}
            `}>
              {index < currentModule ? <CheckCircle size={20} /> : module.icon}
            </div>
            {index < modules.length - 1 && (
              <div className={`flex-1 h-1 mx-2 ${
                index < currentModule ? 'bg-green-500' : 'bg-gray-200'
              }`} />
            )}
          </div>
        ))}
      </div>

      {/* Module Content */}
      <div className="card">
        <div className="flex items-center space-x-3 mb-6">
          <span className="text-3xl">{currentModuleData.icon}</span>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">{currentModuleData.name}</h2>
            <p className="text-gray-500">
              {currentModuleData.type === 'quiz' 
                ? 'Answer the following questions'
                : 'Record yourself reading the text aloud'}
            </p>
          </div>
        </div>

        {/* Quiz Module */}
        {currentModuleData.type === 'quiz' && questions.length > 0 && (
          <div>
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-gray-500">
                  Question {currentQuestion + 1} of {questions.length}
                </span>
                <span className="text-sm text-gray-500">
                  <Clock size={14} className="inline mr-1" />
                  {Math.round((Date.now() - startTime) / 1000)}s
                </span>
              </div>
              
              <p className="text-lg font-medium text-gray-800 mb-6">
                {questions[currentQuestion]?.question}
              </p>

              <div className="grid gap-3">
                {questions[currentQuestion]?.options.map((option, index) => {
                  const isSelected = answers.find(
                    a => a.question_id === questions[currentQuestion].id
                  )?.answer === index;
                  
                  return (
                    <button
                      key={index}
                      onClick={() => handleAnswer(questions[currentQuestion].id, index)}
                      className={`quiz-option text-left ${isSelected ? 'selected' : ''}`}
                    >
                      <span className="font-medium mr-3">{String.fromCharCode(65 + index)}.</span>
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t">
              <button
                onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
                disabled={currentQuestion === 0}
                className="btn btn-secondary flex items-center space-x-2"
              >
                <ChevronLeft size={18} />
                <span>Previous</span>
              </button>

              {currentQuestion < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestion(prev => prev + 1)}
                  disabled={!answers.find(a => a.question_id === questions[currentQuestion]?.id)}
                  className="btn btn-primary flex items-center space-x-2"
                >
                  <span>Next</span>
                  <ChevronRight size={18} />
                </button>
              ) : (
                <button
                  onClick={submitQuizModule}
                  disabled={answers.length < questions.length || submitting}
                  className="btn btn-success flex items-center space-x-2"
                >
                  {submitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Submit</span>
                      <CheckCircle size={18} />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Reading Fluency Module */}
        {currentModuleData.id === 'reading_fluency' && readingPassage && (
          <div>
            <div className="bg-soft-yellow rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-gray-800 mb-3">{readingPassage.title}</h3>
              <p className="text-lg leading-relaxed text-gray-700">
                {readingPassage.text}
              </p>
            </div>

            <div className="flex items-center justify-center space-x-4 py-4">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  disabled={audioBlob !== null}
                  className="btn btn-primary flex items-center space-x-2"
                >
                  <Mic size={20} />
                  <span>{audioBlob ? 'Recording Complete' : 'Start Recording'}</span>
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="btn bg-red-600 text-white hover:bg-red-700 flex items-center space-x-2"
                >
                  <Square size={20} />
                  <span>Stop Recording</span>
                </button>
              )}

              {audioBlob && (
                <audio controls src={URL.createObjectURL(audioBlob)} className="max-w-xs" />
              )}
            </div>

            <div className="flex justify-end pt-4 border-t">
              <button
                onClick={submitAudioModule}
                disabled={!audioBlob || submitting}
                className="btn btn-success flex items-center space-x-2"
              >
                {submitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Submit Recording</span>
                    <ChevronRight size={18} />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Pronunciation Module */}
        {currentModuleData.id === 'pronunciation' && (
          <div>
            <div className="bg-soft-blue rounded-lg p-6 mb-6">
              <p className="text-gray-600 mb-4">
                Read the following words aloud, clearly and at your normal pace:
              </p>
              <div className="flex flex-wrap gap-3">
                {questions.map((item, index) => (
                  <span 
                    key={index}
                    className="px-4 py-2 bg-white rounded-lg text-lg font-medium text-gray-800 shadow-sm"
                  >
                    {item.word}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-center space-x-4 py-4">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  disabled={audioBlob !== null}
                  className="btn btn-primary flex items-center space-x-2"
                >
                  <Mic size={20} />
                  <span>{audioBlob ? 'Recording Complete' : 'Start Recording'}</span>
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="btn bg-red-600 text-white hover:bg-red-700 flex items-center space-x-2"
                >
                  <Square size={20} />
                  <span>Stop Recording</span>
                </button>
              )}

              {audioBlob && (
                <audio controls src={URL.createObjectURL(audioBlob)} className="max-w-xs" />
              )}
            </div>

            <div className="flex justify-end pt-4 border-t">
              <button
                onClick={submitAudioModule}
                disabled={!audioBlob || submitting}
                className="btn btn-success flex items-center space-x-2"
              >
                {submitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Complete Assessment</span>
                    <CheckCircle size={18} />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Help Tips */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-start space-x-3">
          <AlertCircle className="text-blue-600 mt-0.5" size={20} />
          <div>
            <p className="font-medium text-blue-800">Tips for accurate results</p>
            <ul className="text-sm text-blue-700 mt-1 space-y-1">
              <li>• Find a quiet environment with minimal background noise</li>
              <li>• Take your time - there's no rush</li>
              <li>• For audio tasks, speak clearly at your natural pace</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Assessment;
