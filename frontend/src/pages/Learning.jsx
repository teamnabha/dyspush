import { useState, useEffect } from 'react';
import { learningAPI } from '../services/api';
import { 
  BookOpen, 
  Star, 
  Play, 
  CheckCircle,
  Lock,
  Filter,
  Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';

const Learning = () => {
  const [activities, setActivities] = useState([]);
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState('all');
  const [activeActivity, setActiveActivity] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [activitiesRes, recsRes] = await Promise.all([
        learningAPI.getActivities(),
        learningAPI.getRecommendations()
      ]);
      setActivities(activitiesRes.data);
      setRecommendations(recsRes.data);
    } catch (err) {
      console.error('Failed to fetch learning data:', err);
    } finally {
      setLoading(false);
    }
  };

  const activityTypes = [
    { value: 'all', label: 'All Activities' },
    { value: 'phonological', label: 'Phonological' },
    { value: 'reading_fluency', label: 'Reading Fluency' },
    { value: 'word_decoding', label: 'Word Decoding' },
    { value: 'spelling', label: 'Spelling' },
    { value: 'pronunciation', label: 'Pronunciation' }
  ];

  const filteredActivities = selectedType === 'all' 
    ? activities 
    : activities.filter(a => a.activity_type === selectedType);

  const handleStartActivity = async (activity) => {
    setActiveActivity(activity);
  };

  const handleCompleteActivity = async (score) => {
    try {
      await learningAPI.completeActivity(activeActivity.id, score);
      toast.success('Activity completed!');
      setActiveActivity(null);
      fetchData();
    } catch (err) {
      toast.error('Failed to save progress');
    }
  };

  const getDifficultyStars = (level) => {
    return Array(level).fill(0).map((_, i) => (
      <Star key={i} size={14} className="fill-yellow-400 text-yellow-400" />
    ));
  };

  const getTypeColor = (type) => {
    const colors = {
      phonological: 'bg-blue-100 text-blue-700',
      reading_fluency: 'bg-green-100 text-green-700',
      word_decoding: 'bg-purple-100 text-purple-700',
      spelling: 'bg-orange-100 text-orange-700',
      pronunciation: 'bg-pink-100 text-pink-700'
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Activity Modal
  if (activeActivity) {
    const content = JSON.parse(activeActivity.content);
    
    return (
      <div className="max-w-3xl mx-auto">
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-800">{activeActivity.title}</h2>
            <button 
              onClick={() => setActiveActivity(null)}
              className="text-gray-500 hover:text-gray-700"
            >
              Close
            </button>
          </div>

          <p className="text-gray-600 mb-6">{activeActivity.description}</p>

          {/* Activity Content Renderer */}
          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            {content.type === 'matching' && (
              <div>
                <h3 className="font-medium mb-4">Match the rhyming words:</h3>
                <div className="grid grid-cols-2 gap-4">
                  {content.pairs?.map((pair, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-white rounded-lg">
                      <span className="font-medium">{pair.word}</span>
                      <span className="text-primary-600">{pair.rhyme}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {content.type === 'grouping' && (
              <div>
                <h3 className="font-medium mb-4">Find words starting with "{content.target_sound}":</h3>
                <div className="flex flex-wrap gap-2">
                  {content.words?.map((word, i) => (
                    <span 
                      key={i}
                      className={`px-4 py-2 rounded-lg cursor-pointer transition-colors ${
                        word.toLowerCase().startsWith(content.target_sound)
                          ? 'bg-green-100 text-green-700'
                          : 'bg-white text-gray-700'
                      }`}
                    >
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {content.type === 'counting' && (
              <div>
                <h3 className="font-medium mb-4">Count the syllables:</h3>
                <div className="space-y-3">
                  {content.words?.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-white rounded-lg">
                      <span className="font-medium text-lg">{item.word}</span>
                      <span className="text-primary-600 font-bold">{item.syllables} syllables</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {content.type === 'timed_reading' && (
              <div>
                <h3 className="font-medium mb-4">Practice reading these sentences:</h3>
                <div className="space-y-3">
                  {content.sentences?.map((sentence, i) => (
                    <p key={i} className="text-lg p-3 bg-white rounded-lg">
                      {sentence}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {content.type === 'word_families' && (
              <div>
                <h3 className="font-medium mb-4">Learn word families:</h3>
                <div className="space-y-4">
                  {content.families?.map((family, i) => (
                    <div key={i}>
                      <span className="inline-block px-3 py-1 bg-primary-100 text-primary-700 rounded font-medium mb-2">
                        Pattern: {family.pattern}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {family.words?.map((word, j) => (
                          <span key={j} className="px-3 py-1 bg-white rounded text-gray-700">
                            {word}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {content.type === 'read_aloud' && (
              <div>
                <h3 className="font-medium mb-4">Practice saying these phrases:</h3>
                <div className="space-y-3">
                  {content.phrases?.map((phrase, i) => (
                    <p key={i} className="text-lg p-3 bg-white rounded-lg italic">
                      "{phrase}"
                    </p>
                  ))}
                </div>
              </div>
            )}

            {content.type === 'story' && (
              <div>
                <h3 className="font-medium mb-2">{content.title}</h3>
                <p className="text-lg leading-relaxed p-4 bg-white rounded-lg mb-4">
                  {content.text}
                </p>
                {content.questions && (
                  <div className="space-y-2">
                    <p className="font-medium">Comprehension Questions:</p>
                    {content.questions.map((q, i) => (
                      <div key={i} className="p-3 bg-white rounded-lg">
                        <p className="text-gray-700">{q.q}</p>
                        <p className="text-green-600 text-sm mt-1">Answer: {q.a}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-3">
            <button 
              onClick={() => setActiveActivity(null)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button 
              onClick={() => handleCompleteActivity(100)}
              className="btn btn-success flex items-center space-x-2"
            >
              <CheckCircle size={18} />
              <span>Mark Complete</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Learning Activities</h1>
        <p className="text-gray-600">
          Practice and strengthen your skills with these interactive activities
        </p>
      </div>

      {/* Recommendations Banner */}
      {recommendations?.weak_areas?.length > 0 && (
        <div className="card bg-gradient-to-r from-primary-50 to-blue-50 border-primary-200">
          <div className="flex items-start space-x-3">
            <Sparkles className="text-primary-600 mt-1" size={24} />
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Recommended for You</h3>
              <p className="text-gray-600 mb-3">
                Based on your assessment, focus on these areas: {' '}
                <span className="font-medium">
                  {recommendations.weak_areas.map(a => a.replace('_', ' ')).join(', ')}
                </span>
              </p>
              {recommendations.text_recommendations?.length > 0 && (
                <ul className="text-sm text-gray-600 space-y-1">
                  {recommendations.text_recommendations.slice(0, 3).map((rec, i) => (
                    <li key={i} className="flex items-center space-x-2">
                      <CheckCircle size={14} className="text-green-500" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        <Filter size={18} className="text-gray-500 flex-shrink-0" />
        {activityTypes.map((type) => (
          <button
            key={type.value}
            onClick={() => setSelectedType(type.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              selectedType === type.value
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {type.label}
          </button>
        ))}
      </div>

      {/* Activities Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredActivities.map((activity) => (
          <div 
            key={activity.id}
            className="card card-hover cursor-pointer"
            onClick={() => handleStartActivity(activity)}
          >
            <div className="flex items-start justify-between mb-3">
              <span className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(activity.activity_type)}`}>
                {activity.activity_type.replace('_', ' ')}
              </span>
              <div className="flex items-center">
                {getDifficultyStars(activity.difficulty_level)}
              </div>
            </div>
            
            <h3 className="font-semibold text-gray-800 mb-2">{activity.title}</h3>
            <p className="text-sm text-gray-600 mb-4">{activity.description}</p>
            
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">
                {activity.target_skill?.replace('_', ' ')}
              </span>
              <button className="flex items-center space-x-1 text-primary-600 text-sm font-medium">
                <Play size={16} />
                <span>Start</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredActivities.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-500">No activities found for this category</p>
        </div>
      )}
    </div>
  );
};

export default Learning;
