import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FaCheckCircle, FaCircle, FaTrash, FaBook, FaRocket, FaChartLine, 
  FaTrophy, FaClock, FaFire, FaStar, FaSearch, FaDownload, FaShare,
  FaFilter, FaSort, FaBrain, FaLightbulb, FaGraduationCap
} from 'react-icons/fa';
import './App.css';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [skill, setSkill] = useState('');
  const [roadmaps, setRoadmaps] = useState([]);
  const [selectedRoadmap, setSelectedRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState('home');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCompleted, setFilterCompleted] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [showStats, setShowStats] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    fetchRoadmaps();
  }, []);

  useEffect(() => {
    document.body.className = darkMode ? 'dark-mode' : '';
  }, [darkMode]);

  const fetchRoadmaps = async () => {
    try {
      const response = await axios.get(`${API_URL}/roadmaps`);
      setRoadmaps(response.data);
    } catch (error) {
      console.error('Error fetching roadmaps:', error);
    }
  };

  const createRoadmap = async (e) => {
    e.preventDefault();
    if (!skill.trim()) return;

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/roadmap`, { skill });
      setSelectedRoadmap(response.data);
      setRoadmaps([response.data, ...roadmaps]);
      setSkill('');
      setView('roadmap');
    } catch (error) {
      console.error('Error creating roadmap:', error);
      alert('Failed to create roadmap. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleStepCompletion = async (stepNumber, currentStatus) => {
    if (!selectedRoadmap) return;

    try {
      const response = await axios.patch(
        `${API_URL}/roadmap/${selectedRoadmap._id}/step/${stepNumber}`,
        { completed: !currentStatus }
      );
      setSelectedRoadmap(response.data);
      fetchRoadmaps();
    } catch (error) {
      console.error('Error updating step:', error);
    }
  };

  const deleteRoadmap = async (id) => {
    if (!window.confirm('Are you sure you want to delete this roadmap?')) return;

    try {
      await axios.delete(`${API_URL}/roadmap/${id}`);
      setRoadmaps(roadmaps.filter(r => r._id !== id));
      if (selectedRoadmap && selectedRoadmap._id === id) {
        setSelectedRoadmap(null);
        setView('home');
      }
    } catch (error) {
      console.error('Error deleting roadmap:', error);
    }
  };

  const viewRoadmap = (roadmap) => {
    setSelectedRoadmap(roadmap);
    setView('roadmap');
  };

  const calculateProgress = (roadmap) => {
    if (!roadmap || !roadmap.roadmap) return 0;
    const completed = roadmap.roadmap.filter(step => step.completed).length;
    return Math.round((completed / roadmap.roadmap.length) * 100);
  };

  const getStats = () => {
    const total = roadmaps.length;
    const completed = roadmaps.filter(r => calculateProgress(r) === 100).length;
    const inProgress = roadmaps.filter(r => {
      const prog = calculateProgress(r);
      return prog > 0 && prog < 100;
    }).length;
    const totalSteps = roadmaps.reduce((acc, r) => acc + r.roadmap.length, 0);
    const completedSteps = roadmaps.reduce((acc, r) => 
      acc + r.roadmap.filter(s => s.completed).length, 0);

    return { total, completed, inProgress, totalSteps, completedSteps };
  };

  const filteredRoadmaps = roadmaps
    .filter(r => {
      if (searchTerm && !r.skill.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }
      if (filterCompleted === 'completed' && calculateProgress(r) !== 100) return false;
      if (filterCompleted === 'inProgress' && (calculateProgress(r) === 0 || calculateProgress(r) === 100)) return false;
      if (filterCompleted === 'notStarted' && calculateProgress(r) !== 0) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'recent') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'progress') return calculateProgress(b) - calculateProgress(a);
      if (sortBy === 'name') return a.skill.localeCompare(b.skill);
      return 0;
    });

  const exportRoadmap = (roadmap) => {
    const data = `
SKILLPATH LEARNING ROADMAP
==========================
Skill: ${roadmap.skill}
Progress: ${calculateProgress(roadmap)}%
Created: ${new Date(roadmap.createdAt).toLocaleDateString()}

LEARNING PATH:
${roadmap.roadmap.map((step, idx) => `
${idx + 1}. ${step.title} ${step.completed ? '✓' : '○'}
   ${step.description}
   
   Resources:
   ${step.resources.map(r => `   - ${r.name}: ${r.url}`).join('\n')}
`).join('\n')}
    `;
    
    const blob = new Blob([data], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${roadmap.skill.replace(/\s+/g, '_')}_roadmap.txt`;
    a.click();
  };

  const shareRoadmap = (roadmap) => {
    const text = `Check out my learning roadmap for ${roadmap.skill} on SkillPath! Progress: ${calculateProgress(roadmap)}%`;
    if (navigator.share) {
      navigator.share({ title: 'SkillPath Roadmap', text });
    } else {
      navigator.clipboard.writeText(text);
      alert('Roadmap info copied to clipboard!');
    }
  };

  // Render Header with Navigation
  const renderHeader = () => (
    <header className="app-header">
      <div className="header-content">
        <div className="logo-section" onClick={() => setView('home')}>
          <FaGraduationCap className="logo-icon" />
          <h1 className="logo-text">SkillPath</h1>
        </div>
        <nav className="nav-menu">
          <button 
            className={`nav-btn ${view === 'home' ? 'active' : ''}`}
            onClick={() => setView('home')}
          >
            <FaRocket /> Dashboard
          </button>
          <button 
            className={`nav-btn ${view === 'create' ? 'active' : ''}`}
            onClick={() => setView('create')}
          >
            <FaLightbulb /> Create
          </button>
          <button 
            className="nav-btn"
            onClick={() => setShowStats(!showStats)}
          >
            <FaChartLine /> Stats
          </button>
          <button 
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </nav>
      </div>
    </header>
  );

  // Render Stats Modal
  const renderStats = () => {
    if (!showStats) return null;
    const stats = getStats();

    return (
      <div className="modal-overlay" onClick={() => setShowStats(false)}>
        <div className="modal-content stats-modal" onClick={(e) => e.stopPropagation()}>
          <button className="modal-close" onClick={() => setShowStats(false)}>×</button>
          <h2><FaTrophy /> Your Learning Statistics</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <FaBook className="stat-icon" />
              <div className="stat-number">{stats.total}</div>
              <div className="stat-label">Total Roadmaps</div>
            </div>
            <div className="stat-card success">
              <FaCheckCircle className="stat-icon" />
              <div className="stat-number">{stats.completed}</div>
              <div className="stat-label">Completed</div>
            </div>
            <div className="stat-card warning">
              <FaFire className="stat-icon" />
              <div className="stat-number">{stats.inProgress}</div>
              <div className="stat-label">In Progress</div>
            </div>
            <div className="stat-card info">
              <FaStar className="stat-icon" />
              <div className="stat-number">{stats.completedSteps}/{stats.totalSteps}</div>
              <div className="stat-label">Steps Completed</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render Home View with Advanced Features
  const renderHome = () => (
    <div className="home-container">
      {roadmaps.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <FaBrain size={80} />
          </div>
          <h2>Start Your Learning Journey</h2>
          <p>Create your first personalized learning roadmap and track your progress</p>
          <button className="cta-button" onClick={() => setView('create')}>
            <FaRocket /> Create First Roadmap
          </button>
        </div>
      ) : (
        <>
          <div className="dashboard-header">
            <div className="welcome-section">
              <h1 className="gradient-text">Your Learning Dashboard</h1>
              <p>Track your progress and achieve your goals</p>
            </div>
            <button className="cta-button" onClick={() => setView('create')}>
              <FaRocket /> New Roadmap
            </button>
          </div>

          <div className="filters-section">
            <div className="search-box">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search roadmaps..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="filter-controls">
              <div className="filter-group">
                <FaFilter />
                <select 
                  value={filterCompleted}
                  onChange={(e) => setFilterCompleted(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All</option>
                  <option value="completed">Completed</option>
                  <option value="inProgress">In Progress</option>
                  <option value="notStarted">Not Started</option>
                </select>
              </div>
              <div className="filter-group">
                <FaSort />
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="filter-select"
                >
                  <option value="recent">Most Recent</option>
                  <option value="progress">By Progress</option>
                  <option value="name">By Name</option>
                </select>
              </div>
            </div>
          </div>

          <div className="roadmap-grid">
            {filteredRoadmaps.map((roadmap) => {
              const progress = calculateProgress(roadmap);
              return (
                <div key={roadmap._id} className="roadmap-card-modern">
                  <div className="card-header">
                    <div className="card-badge">
                      {progress === 100 ? <FaTrophy /> : <FaClock />}
                    </div>
                    <button 
                      className="card-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteRoadmap(roadmap._id);
                      }}
                    >
                      <FaTrash />
                    </button>
                  </div>
                  
                  <div className="card-content" onClick={() => viewRoadmap(roadmap)}>
                    <h3 className="card-title">{roadmap.skill}</h3>
                    
                    <div className="progress-section">
                      <div className="progress-info">
                        <span className="progress-label">Progress</span>
                        <span className="progress-percent">{progress}%</span>
                      </div>
                      <div className="progress-bar-modern">
                        <div 
                          className={`progress-fill-modern ${progress === 100 ? 'complete' : ''}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="card-meta">
                      <span className="meta-item">
                        <FaBook /> {roadmap.roadmap.length} steps
                      </span>
                      <span className="meta-item">
                        <FaCheckCircle /> {roadmap.roadmap.filter(s => s.completed).length} done
                      </span>
                    </div>
                  </div>

                  <div className="card-actions">
                    <button 
                      className="action-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        viewRoadmap(roadmap);
                      }}
                    >
                      View Details
                    </button>
                    <button 
                      className="icon-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        exportRoadmap(roadmap);
                      }}
                      title="Export"
                    >
                      <FaDownload />
                    </button>
                    <button 
                      className="icon-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        shareRoadmap(roadmap);
                      }}
                      title="Share"
                    >
                      <FaShare />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );

  // Render Create View with Enhanced UI
  const renderCreate = () => (
    <div className="create-container-modern">
      <div className="create-wrapper">
        <div className="create-header-section">
          <div className="create-icon-large">
            <FaLightbulb />
          </div>
          <h2 className="gradient-text">Generate Your Learning Path</h2>
          <p className="create-subtitle">
            Enter any skill and get a personalized, step-by-step roadmap with curated resources
          </p>
        </div>
        
        <form onSubmit={createRoadmap} className="create-form-modern">
          <div className="input-wrapper">
            <FaSearch className="input-icon" />
            <input
              type="text"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              placeholder="What do you want to learn? (e.g., Data Science, React, Python)"
              className="skill-input-modern"
              disabled={loading}
            />
          </div>
          
          <button 
            type="submit" 
            className="generate-btn-modern"
            disabled={loading || !skill.trim()}
          >
            {loading ? (
              <>
                <div className="spinner" />
                Generating Your Roadmap...
              </>
            ) : (
              <>
                <FaRocket /> Generate Roadmap
              </>
            )}
          </button>
        </form>

        <div className="suggestions-modern">
          <p className="suggestions-title">🔥 Popular Learning Paths</p>
          <div className="suggestion-grid">
            {[
              { name: 'Data Science', icon: '📊', color: '#667eea' },
              { name: 'Web Development', icon: '💻', color: '#f093fb' },
              { name: 'Machine Learning', icon: '🤖', color: '#4facfe' },
              { name: 'Python', icon: '🐍', color: '#43e97b' },
              { name: 'React', icon: '⚛️', color: '#fa709a' },
              { name: 'JavaScript', icon: '🟨', color: '#feca57' },
              { name: 'AI', icon: '🧠', color: '#ee5a6f' },
              { name: 'DevOps', icon: '🚀', color: '#c471ed' }
            ].map(s => (
              <div
                key={s.name}
                className="suggestion-card"
                onClick={() => setSkill(s.name)}
                style={{ '--card-color': s.color }}
              >
                <span className="suggestion-icon">{s.icon}</span>
                <span className="suggestion-name">{s.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Render Roadmap View with Timeline Design
  const renderRoadmap = () => {
    if (!selectedRoadmap) return null;
    const progress = calculateProgress(selectedRoadmap);

    return (
      <div className="roadmap-container-modern">
        <button className="back-btn-modern" onClick={() => setView('home')}>
          ← Back to Dashboard
        </button>

        <div className="roadmap-hero">
          <div className="hero-content">
            <div className="hero-badge">
              {progress === 100 ? '🏆 Completed' : '🎯 In Progress'}
            </div>
            <h1 className="hero-title">{selectedRoadmap.skill}</h1>
            <p className="hero-subtitle">Your personalized learning journey</p>
          </div>
          
          <div className="hero-stats">
            <div className="circular-progress-modern">
              <svg className="progress-ring" width="120" height="120">
                <circle
                  className="progress-ring-circle-bg"
                  cx="60"
                  cy="60"
                  r="54"
                />
                <circle
                  className="progress-ring-circle"
                  cx="60"
                  cy="60"
                  r="54"
                  style={{
                    strokeDasharray: `${2 * Math.PI * 54}`,
                    strokeDashoffset: `${2 * Math.PI * 54 * (1 - progress / 100)}`
                  }}
                />
              </svg>
              <div className="progress-text">
                <span className="progress-number">{progress}%</span>
              </div>
            </div>
            <div className="hero-actions">
              <button 
                className="hero-action-btn"
                onClick={() => exportRoadmap(selectedRoadmap)}
              >
                <FaDownload /> Export
              </button>
              <button 
                className="hero-action-btn"
                onClick={() => shareRoadmap(selectedRoadmap)}
              >
                <FaShare /> Share
              </button>
            </div>
          </div>
        </div>

        <div className="timeline-container">
          {selectedRoadmap.roadmap.map((step, index) => (
            <div 
              key={step.step} 
              className={`timeline-item ${step.completed ? 'completed' : ''}`}
            >
              <div className="timeline-marker">
                <div className="marker-dot" />
                <div className="marker-number">{step.step}</div>
              </div>
              
              <div className="timeline-content">
                <div className="timeline-header">
                  <div className="timeline-title-section">
                    <h3 className="timeline-title">{step.title}</h3>
                    {step.completed && <span className="completed-badge">✓ Done</span>}
                  </div>
                  <button
                    className={`complete-toggle ${step.completed ? 'completed' : ''}`}
                    onClick={() => toggleStepCompletion(step.step, step.completed)}
                  >
                    {step.completed ? <FaCheckCircle /> : <FaCircle />}
                  </button>
                </div>
                
                <p className="timeline-description">{step.description}</p>
                
                <div className="resources-modern">
                  <h4 className="resources-title">📚 Learning Resources</h4>
                  <div className="resources-grid">
                    {step.resources.map((resource, idx) => (
                      <a
                        key={idx}
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="resource-card"
                      >
                        <div className="resource-icon">🔗</div>
                        <div className="resource-name">{resource.name}</div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="App">
      {renderHeader()}
      <main className="main-content">
        {view === 'home' && renderHome()}
        {view === 'create' && renderCreate()}
        {view === 'roadmap' && renderRoadmap()}
      </main>
      {renderStats()}
    </div>
  );
}

export default App;