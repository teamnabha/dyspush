import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI } from '../services/api';
import { 
  ClipboardList, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowRight,
  Users,
  BarChart3
} from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement } from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await dashboardAPI.getStats();
      setStats(response.data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'moderate': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const riskChartData = stats ? {
    labels: ['Low Risk', 'Moderate Risk', 'High Risk'],
    datasets: [{
      data: [
        stats.risk_distribution.low,
        stats.risk_distribution.moderate,
        stats.risk_distribution.high
      ],
      backgroundColor: ['#22c55e', '#eab308', '#ef4444'],
      borderWidth: 0
    }]
  } : null;

  const trendChartData = stats?.improvement_trend ? {
    labels: stats.improvement_trend.map((_, i) => `Test ${i + 1}`),
    datasets: [{
      label: 'Score',
      data: stats.improvement_trend.map(t => t.score),
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      fill: true,
      tension: 0.4
    }]
  } : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome back, {user?.full_name}!</h1>
        <p className="text-white/80">
          {user?.role === 'student' 
            ? 'Track your progress and continue your learning journey.'
            : `View and manage ${user?.role === 'parent' ? "your child's" : 'student'} assessments.`
          }
        </p>
        {user?.role === 'student' && (
          <Link 
            to="/assessment"
            className="inline-flex items-center space-x-2 mt-4 px-5 py-2.5 bg-white text-primary-600 rounded-lg font-medium hover:bg-gray-100 transition-colors"
          >
            <span>Start New Assessment</span>
            <ArrowRight size={18} />
          </Link>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
              <ClipboardList className="text-primary-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Assessments</p>
              <p className="text-2xl font-bold text-gray-800">{stats?.total_assessments || 0}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-green-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Average Score</p>
              <p className="text-2xl font-bold text-gray-800">{stats?.average_score || 0}%</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <BarChart3 className="text-blue-600" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Risk Distribution</p>
              <div className="flex items-center space-x-2 mt-1">
                <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                <span className="text-sm">{stats?.risk_distribution?.low || 0}</span>
                <span className="w-3 h-3 bg-yellow-500 rounded-full ml-2"></span>
                <span className="text-sm">{stats?.risk_distribution?.moderate || 0}</span>
                <span className="w-3 h-3 bg-red-500 rounded-full ml-2"></span>
                <span className="text-sm">{stats?.risk_distribution?.high || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution Chart */}
        {stats?.total_assessments > 0 && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Risk Distribution</h3>
            <div className="w-48 h-48 mx-auto">
              <Doughnut 
                data={riskChartData} 
                options={{
                  plugins: {
                    legend: {
                      position: 'bottom'
                    }
                  },
                  cutout: '60%'
                }}
              />
            </div>
          </div>
        )}

        {/* Progress Trend */}
        {trendChartData && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Progress Trend</h3>
            <Line 
              data={trendChartData}
              options={{
                plugins: {
                  legend: {
                    display: false
                  }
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

      {/* Recent Assessments */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Recent Assessments</h3>
          {stats?.recent_assessments?.length > 0 && (
            <Link to="/progress" className="text-primary-600 text-sm hover:underline">
              View all
            </Link>
          )}
        </div>

        {stats?.recent_assessments?.length > 0 ? (
          <div className="space-y-3">
            {stats.recent_assessments.map((assessment) => (
              <Link
                key={assessment.id}
                to={`/results/${assessment.id}`}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    assessment.risk_level === 'low' ? 'bg-green-100' :
                    assessment.risk_level === 'moderate' ? 'bg-yellow-100' : 'bg-red-100'
                  }`}>
                    {assessment.risk_level === 'low' ? (
                      <CheckCircle className="text-green-600" size={20} />
                    ) : assessment.risk_level === 'moderate' ? (
                      <AlertCircle className="text-yellow-600" size={20} />
                    ) : (
                      <AlertCircle className="text-red-600" size={20} />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">Assessment #{assessment.id}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(assessment.completed_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-800">{assessment.overall_score}%</p>
                  <p className={`text-sm capitalize ${
                    assessment.risk_level === 'low' ? 'text-green-600' :
                    assessment.risk_level === 'moderate' ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {assessment.risk_level} risk
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Clock className="mx-auto text-gray-400 mb-3" size={48} />
            <p className="text-gray-500 mb-4">No assessments completed yet</p>
            {user?.role === 'student' && (
              <Link 
                to="/assessment"
                className="btn btn-primary inline-flex items-center space-x-2"
              >
                <span>Start Your First Assessment</span>
                <ArrowRight size={18} />
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link 
          to="/assessment"
          className="card card-hover flex items-center space-x-4"
        >
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
            <ClipboardList className="text-primary-600" size={24} />
          </div>
          <div>
            <p className="font-medium text-gray-800">Take Assessment</p>
            <p className="text-sm text-gray-500">Start a new screening</p>
          </div>
        </Link>

        <Link 
          to="/learning"
          className="card card-hover flex items-center space-x-4"
        >
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
            <TrendingUp className="text-green-600" size={24} />
          </div>
          <div>
            <p className="font-medium text-gray-800">Learning Activities</p>
            <p className="text-sm text-gray-500">Practice and improve</p>
          </div>
        </Link>

        <Link 
          to="/help"
          className="card card-hover flex items-center space-x-4"
        >
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <Users className="text-blue-600" size={24} />
          </div>
          <div>
            <p className="font-medium text-gray-800">Get Support</p>
            <p className="text-sm text-gray-500">Help & resources</p>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
