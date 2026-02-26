import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { assessmentAPI } from '../services/api';
import { 
  Download, 
  Share2, 
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  TrendingUp,
  BookOpen,
  Printer
} from 'lucide-react';
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';
import { Radar } from 'react-chartjs-2';
import toast from 'react-hot-toast';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const Results = () => {
  const { id } = useParams();
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssessment();
  }, [id]);

  const fetchAssessment = async () => {
    try {
      const response = await assessmentAPI.getById(id);
      setAssessment(response.data);
    } catch (err) {
      toast.error('Failed to load assessment results');
    } finally {
      setLoading(false);
    }
  };

  const getRiskConfig = (level) => {
    switch (level) {
      case 'low':
        return {
          color: 'text-green-600',
          bg: 'bg-green-50',
          border: 'border-green-200',
          icon: CheckCircle,
          label: 'Low Risk',
          description: 'The screening results indicate a low risk for dyslexia indicators.'
        };
      case 'moderate':
        return {
          color: 'text-yellow-600',
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          icon: AlertTriangle,
          label: 'Moderate Risk',
          description: 'Some indicators suggest areas that may benefit from additional support or monitoring.'
        };
      case 'high':
        return {
          color: 'text-red-600',
          bg: 'bg-red-50',
          border: 'border-red-200',
          icon: AlertCircle,
          label: 'High Risk',
          description: 'The screening results suggest consulting with a learning specialist for further evaluation.'
        };
      default:
        return {
          color: 'text-gray-600',
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          icon: AlertCircle,
          label: 'Unknown',
          description: ''
        };
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Create downloadable report
    const reportContent = `
DYSLEXIA SCREENING REPORT
========================

Assessment ID: ${assessment.id}
Date: ${new Date(assessment.completed_at).toLocaleDateString()}

OVERALL RESULTS
---------------
Score: ${assessment.overall_score}%
Risk Level: ${assessment.risk_level.toUpperCase()}

SKILL AREA SCORES
-----------------
Phonological Awareness: ${assessment.phonological_score}%
Reading Fluency: ${assessment.reading_fluency_score}%
Word Decoding: ${assessment.word_decoding_score}%
Spelling: ${assessment.spelling_score}%
Pronunciation: ${assessment.pronunciation_score}%

${assessment.report_summary || ''}

RECOMMENDATIONS
---------------
${assessment.recommendations ? JSON.parse(assessment.recommendations).join('\n') : 'No recommendations available.'}

---
This is a screening tool, not a diagnostic instrument.
Please consult a qualified professional for formal diagnosis.
    `.trim();

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dyslexia-screening-report-${assessment.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Report downloaded');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="mx-auto text-gray-400 mb-4" size={48} />
        <p className="text-gray-500">Assessment not found</p>
        <Link to="/dashboard" className="btn btn-primary mt-4">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const riskConfig = getRiskConfig(assessment.risk_level);
  const RiskIcon = riskConfig.icon;

  const radarData = {
    labels: ['Phonological', 'Reading Fluency', 'Word Decoding', 'Spelling', 'Pronunciation'],
    datasets: [{
      label: 'Your Scores',
      data: [
        assessment.phonological_score,
        assessment.reading_fluency_score,
        assessment.word_decoding_score,
        assessment.spelling_score,
        assessment.pronunciation_score
      ],
      backgroundColor: 'rgba(59, 130, 246, 0.2)',
      borderColor: 'rgba(59, 130, 246, 1)',
      borderWidth: 2,
      pointBackgroundColor: 'rgba(59, 130, 246, 1)',
      pointBorderColor: '#fff',
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: 'rgba(59, 130, 246, 1)'
    }]
  };

  const radarOptions = {
    scales: {
      r: {
        beginAtZero: true,
        max: 100,
        ticks: {
          stepSize: 20
        }
      }
    },
    plugins: {
      legend: {
        display: false
      }
    }
  };

  const recommendations = assessment.recommendations 
    ? JSON.parse(assessment.recommendations) 
    : [];

  const skillAreas = [
    { name: 'Phonological Awareness', score: assessment.phonological_score, desc: 'Recognizing and manipulating sounds' },
    { name: 'Reading Fluency', score: assessment.reading_fluency_score, desc: 'Speed and smoothness of reading' },
    { name: 'Word Decoding', score: assessment.word_decoding_score, desc: 'Sounding out words' },
    { name: 'Spelling', score: assessment.spelling_score, desc: 'Recognizing correct spellings' },
    { name: 'Pronunciation', score: assessment.pronunciation_score, desc: 'Clarity of speech' }
  ];

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 no-print">
        <Link 
          to="/dashboard" 
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
        >
          <ArrowLeft size={20} />
          <span>Back to Dashboard</span>
        </Link>
        <div className="flex items-center space-x-3">
          <button onClick={handlePrint} className="btn btn-secondary flex items-center space-x-2">
            <Printer size={18} />
            <span className="hidden sm:inline">Print</span>
          </button>
          <button onClick={handleDownload} className="btn btn-primary flex items-center space-x-2">
            <Download size={18} />
            <span className="hidden sm:inline">Download</span>
          </button>
        </div>
      </div>

      {/* Main Result Card */}
      <div className={`card ${riskConfig.border} border-2 mb-6`}>
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          <div className={`w-24 h-24 ${riskConfig.bg} rounded-full flex items-center justify-center flex-shrink-0`}>
            <RiskIcon className={riskConfig.color} size={48} />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-2xl font-bold text-gray-800 mb-1">Assessment Results</h1>
            <p className="text-gray-500 mb-4">
              Completed on {new Date(assessment.completed_at).toLocaleDateString()}
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              <div className="text-center">
                <p className="text-4xl font-bold text-gray-800">{assessment.overall_score}%</p>
                <p className="text-sm text-gray-500">Overall Score</p>
              </div>
              <div className={`px-4 py-2 rounded-lg ${riskConfig.bg} ${riskConfig.border} border`}>
                <p className={`font-semibold ${riskConfig.color}`}>{riskConfig.label}</p>
              </div>
            </div>
            <p className="mt-4 text-gray-600">{riskConfig.description}</p>
          </div>
        </div>
      </div>

      {/* Skill Breakdown */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Radar Chart */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Skill Profile</h2>
          <div className="w-full max-w-sm mx-auto">
            <Radar data={radarData} options={radarOptions} />
          </div>
        </div>

        {/* Score Bars */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Detailed Scores</h2>
          <div className="space-y-4">
            {skillAreas.map((skill, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">{skill.name}</span>
                  <span className={`text-sm font-semibold ${
                    skill.score >= 70 ? 'text-green-600' :
                    skill.score >= 50 ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {skill.score}%
                  </span>
                </div>
                <div className="progress-bar">
                  <div 
                    className={`progress-bar-fill ${
                      skill.score >= 70 ? 'bg-green-500' :
                      skill.score >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${skill.score}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">{skill.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="card mb-6">
          <div className="flex items-center space-x-3 mb-4">
            <TrendingUp className="text-primary-600" size={24} />
            <h2 className="text-lg font-semibold text-gray-800">Personalized Recommendations</h2>
          </div>
          <ul className="space-y-3">
            {recommendations.map((rec, index) => (
              <li key={index} className="flex items-start space-x-3">
                <CheckCircle className="text-green-500 mt-0.5 flex-shrink-0" size={18} />
                <span className="text-gray-700">{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Next Steps */}
      <div className="card bg-gradient-to-r from-primary-50 to-blue-50 border-primary-200">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">What's Next?</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Link 
            to="/learning"
            className="flex items-center space-x-3 p-4 bg-white rounded-lg hover:shadow-md transition-shadow"
          >
            <BookOpen className="text-primary-600" size={24} />
            <div>
              <p className="font-medium text-gray-800">Practice Activities</p>
              <p className="text-sm text-gray-500">Strengthen your skills with tailored exercises</p>
            </div>
          </Link>
          <Link 
            to="/help"
            className="flex items-center space-x-3 p-4 bg-white rounded-lg hover:shadow-md transition-shadow"
          >
            <AlertCircle className="text-primary-600" size={24} />
            <div>
              <p className="font-medium text-gray-800">Learn More</p>
              <p className="text-sm text-gray-500">Resources about dyslexia and support options</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-6 p-4 bg-gray-100 rounded-lg text-sm text-gray-600">
        <p className="font-medium mb-1">Important Notice</p>
        <p>
          This screening tool is designed to identify potential indicators of dyslexia and should not 
          be used as a diagnostic tool. For a formal diagnosis, please consult with a qualified 
          educational psychologist, learning specialist, or healthcare professional.
        </p>
      </div>
    </div>
  );
};

export default Results;
