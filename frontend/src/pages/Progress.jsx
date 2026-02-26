import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { assessmentAPI, learningAPI, dashboardAPI } from '../services/api';
import { 
  TrendingUp, 
  Calendar,
  Target,
  Award,
  ChevronRight,
  BarChart3
} from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

const Progress = () => {
  const { user } = useAuth();
  const [assessments, setAssessments] = useState([]);
  const [learningProgress, setLearningProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [assessmentsRes, progressRes] = await Promise.all([
        assessmentAPI.getHistory(20),
        learningAPI.getProgress()
      ]);
      setAssessments(assessmentsRes.data);
      setLearningProgress(progressRes.data);
    } catch (err) {
      console.error('Failed to fetch progress data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'moderate': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  // Prepare chart data
  const scoreChartData = {
    labels: assessments.slice().reverse().map((_, i) => `Test ${i + 1}`),
    datasets: [{
      label: 'Overall Score',
      data: assessments.slice().reverse().map(a => a.overall_score),
      borderColor: 'rgb(59, 130, 246)',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      fill: true,
      tension: 0.4
    }]
  };

  const skillsChartData = assessments.length > 0 ? {
    labels: ['Phonological', 'Reading', 'Decoding', 'Spelling', 'Pronunciation'],
    datasets: [{
      label: 'Latest Assessment',
      data: [
        assessments[0].phonological_score,
        assessments[0].reading_fluency_score,
        assessments[0].word_decoding_score,
        assessments[0].spelling_score,
        assessments[0].pronunciation_score
      ],
      backgroundColor: [
        'rgba(59, 130, 246, 0.8)',
        'rgba(34, 197, 94, 0.8)',
        'rgba(168, 85, 247, 0.8)',
        'rgba(249, 115, 22, 0.8)',
        'rgba(236, 72, 153, 0.8)'
      ]
    }]
  } : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Calculate statistics
  const latestScore = assessments[0]?.overall_score || 0;
  const firstScore = assessments[assessments.length - 1]?.overall_score || 0;
  const improvement = assessments.length > 1 ? latestScore - firstScore : 0;
  const avgScore = assessments.length > 0 
    ? (assessments.reduce((sum, a) => sum + a.overall_score, 0) / assessments.length).toFixed(1)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Progress Tracking</h1>
        <p className="text-gray-600">Monitor your improvement over time</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <Target className="text-primary-600" size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{assessments.length}</p>
              <p className="text-sm text-gray-500">Assessments</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-green-600" size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{latestScore}%</p>
              <p className="text-sm text-gray-500">Latest Score</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <BarChart3 className="text-blue-600" size={20} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{avgScore}%</p>
              <p className="text-sm text-gray-500">Average</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              improvement >= 0 ? 'bg-green-100' : 'bg-red-100'
            }`}>
              <Award className={improvement >= 0 ? 'text-green-600' : 'text-red-600'} size={20} />
            </div>
            <div>
              <p className={`text-2xl font-bold ${improvement >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {improvement >= 0 ? '+' : ''}{improvement.toFixed(1)}%
              </p>
              <p className="text-sm text-gray-500">Improvement</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      {assessments.length > 0 && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Score Trend */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Score Trend</h3>
            <Line 
              data={scoreChartData}
              options={{
                responsive: true,
                plugins: {
                  legend: { display: false }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    max: 100
                  }
                }
              }}
            />
          </div>

          {/* Skills Breakdown */}
          {skillsChartData && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Skills Breakdown (Latest)</h3>
              <Bar 
                data={skillsChartData}
                options={{
                  responsive: true,
                  plugins: {
                    legend: { display: false }
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      max: 100
                    }
                  }
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Learning Progress */}
      {learningProgress && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Learning Activities Progress</h3>
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-600">Activities Completed</span>
            <span className="font-semibold">
              {learningProgress.completed_activities} / {learningProgress.total_activities}
            </span>
          </div>
          <div className="progress-bar h-4">
            <div 
              className="progress-bar-fill bg-green-500"
              style={{ width: `${learningProgress.completion_rate}%` }}
            />
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {learningProgress.completion_rate}% complete
          </p>
        </div>
      )}

      {/* Assessment History */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Assessment History</h3>
        
        {assessments.length > 0 ? (
          <div className="space-y-3">
            {assessments.map((assessment) => (
              <Link
                key={assessment.id}
                to={`/results/${assessment.id}`}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 text-gray-500">
                    <Calendar size={16} />
                    <span className="text-sm">
                      {new Date(assessment.completed_at).toLocaleDateString()}
                    </span>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${getRiskColor(assessment.risk_level)}`}>
                    {assessment.risk_level} risk
                  </span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="font-semibold text-gray-800">{assessment.overall_score}%</span>
                  <ChevronRight size={18} className="text-gray-400" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Target className="mx-auto text-gray-400 mb-3" size={48} />
            <p className="text-gray-500 mb-4">No assessments completed yet</p>
            <Link to="/assessment" className="btn btn-primary">
              Take Your First Assessment
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Progress;
