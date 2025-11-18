const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/skillpath', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB Connected'))
.catch((err) => console.error('❌ MongoDB Connection Error:', err));

// Roadmap Schema
const roadmapSchema = new mongoose.Schema({
  skill: { type: String, required: true },
  roadmap: [{
    step: Number,
    title: String,
    description: String,
    resources: [{
      name: String,
      url: String
    }],
    completed: { type: Boolean, default: false }
  }],
  createdAt: { type: Date, default: Date.now }
});

const Roadmap = mongoose.model('Roadmap', roadmapSchema);

// Generate Roadmap with Real URLs
const generateRoadmap = (skill) => {
  const roadmapTemplates = {
    'data science': [
      {
        step: 1,
        title: 'Learn Python Basics',
        description: 'Master Python fundamentals including variables, loops, functions, and OOP',
        resources: [
          { name: 'Python.org Official Tutorial', url: 'https://docs.python.org/3/tutorial/' },
          { name: 'Codecademy Python Course', url: 'https://www.codecademy.com/learn/learn-python-3' },
          { name: 'Automate the Boring Stuff (Free Book)', url: 'https://automatetheboringstuff.com/' }
        ]
      },
      {
        step: 2,
        title: 'Statistics & Mathematics',
        description: 'Understand probability, statistics, linear algebra, and calculus basics',
        resources: [
          { name: 'Khan Academy Statistics', url: 'https://www.khanacademy.org/math/statistics-probability' },
          { name: 'StatQuest YouTube Channel', url: 'https://www.youtube.com/user/joshstarmer' },
          { name: '3Blue1Brown Linear Algebra', url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab' }
        ]
      },
      {
        step: 3,
        title: 'Data Manipulation with Pandas',
        description: 'Learn data cleaning, transformation, and analysis using Pandas',
        resources: [
          { name: 'Pandas Official Documentation', url: 'https://pandas.pydata.org/docs/user_guide/index.html' },
          { name: 'Kaggle Pandas Course', url: 'https://www.kaggle.com/learn/pandas' },
          { name: 'Real Python Pandas Tutorials', url: 'https://realpython.com/learning-paths/pandas-data-science/' }
        ]
      },
      {
        step: 4,
        title: 'Data Visualization',
        description: 'Master Matplotlib, Seaborn, and Plotly for creating insightful visualizations',
        resources: [
          { name: 'Matplotlib Tutorials', url: 'https://matplotlib.org/stable/tutorials/index.html' },
          { name: 'Seaborn Gallery', url: 'https://seaborn.pydata.org/examples/index.html' },
          { name: 'Plotly Python Guide', url: 'https://plotly.com/python/' }
        ]
      },
      {
        step: 5,
        title: 'Machine Learning Fundamentals',
        description: 'Learn supervised and unsupervised learning algorithms',
        resources: [
          { name: 'Scikit-learn Documentation', url: 'https://scikit-learn.org/stable/tutorial/index.html' },
          { name: 'Andrew Ng ML Course (Coursera)', url: 'https://www.coursera.org/learn/machine-learning' },
          { name: 'Google ML Crash Course', url: 'https://developers.google.com/machine-learning/crash-course' }
        ]
      },
      {
        step: 6,
        title: 'Deep Learning & Neural Networks',
        description: 'Explore TensorFlow, Keras, and PyTorch for advanced ML',
        resources: [
          { name: 'TensorFlow Tutorials', url: 'https://www.tensorflow.org/tutorials' },
          { name: 'Fast.ai Practical Deep Learning', url: 'https://course.fast.ai/' },
          { name: 'PyTorch Tutorials', url: 'https://pytorch.org/tutorials/' }
        ]
      }
    ],
    'web development': [
      {
        step: 1,
        title: 'HTML & CSS Fundamentals',
        description: 'Learn semantic HTML5 and modern CSS3 with Flexbox and Grid',
        resources: [
          { name: 'MDN Web Docs - HTML', url: 'https://developer.mozilla.org/en-US/docs/Learn/HTML' },
          { name: 'FreeCodeCamp Responsive Web Design', url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/' },
          { name: 'CSS-Tricks Complete Guide', url: 'https://css-tricks.com/guides/' }
        ]
      },
      {
        step: 2,
        title: 'JavaScript Essentials',
        description: 'Master JavaScript ES6+, DOM manipulation, and async programming',
        resources: [
          { name: 'JavaScript.info Modern Tutorial', url: 'https://javascript.info/' },
          { name: 'Eloquent JavaScript (Free Book)', url: 'https://eloquentjavascript.net/' },
          { name: 'MDN JavaScript Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide' }
        ]
      },
      {
        step: 3,
        title: 'Frontend Framework (React)',
        description: 'Build interactive UIs with React, hooks, and component architecture',
        resources: [
          { name: 'React Official Documentation', url: 'https://react.dev/learn' },
          { name: 'React Tutorial for Beginners', url: 'https://react.dev/learn/tutorial-tic-tac-toe' },
          { name: 'Scrimba React Course', url: 'https://scrimba.com/learn/learnreact' }
        ]
      },
      {
        step: 4,
        title: 'Backend with Node.js',
        description: 'Create REST APIs using Express.js and Node.js',
        resources: [
          { name: 'Node.js Official Docs', url: 'https://nodejs.org/en/docs/guides/getting-started-guide/' },
          { name: 'Express.js Guide', url: 'https://expressjs.com/en/starter/installing.html' },
          { name: 'FreeCodeCamp Node.js Course', url: 'https://www.freecodecamp.org/news/free-8-hour-node-express-course/' }
        ]
      },
      {
        step: 5,
        title: 'Database Management',
        description: 'Learn MongoDB for NoSQL and PostgreSQL for SQL databases',
        resources: [
          { name: 'MongoDB University', url: 'https://university.mongodb.com/' },
          { name: 'PostgreSQL Tutorial', url: 'https://www.postgresqltutorial.com/' },
          { name: 'FreeCodeCamp Database Course', url: 'https://www.freecodecamp.org/news/learn-sql-free-relational-database-courses-for-beginners/' }
        ]
      },
      {
        step: 6,
        title: 'Deployment & DevOps',
        description: 'Deploy applications using Git, Docker, and cloud platforms',
        resources: [
          { name: 'Git Documentation', url: 'https://git-scm.com/doc' },
          { name: 'Docker Getting Started', url: 'https://docs.docker.com/get-started/' },
          { name: 'Vercel Deployment Guide', url: 'https://vercel.com/docs' }
        ]
      }
    ],
    'machine learning': [
      {
        step: 1,
        title: 'Programming Foundation',
        description: 'Master Python programming and essential libraries',
        resources: [
          { name: 'Python Official Tutorial', url: 'https://docs.python.org/3/tutorial/' },
          { name: 'NumPy Quickstart', url: 'https://numpy.org/doc/stable/user/quickstart.html' },
          { name: 'Jupyter Notebook Documentation', url: 'https://jupyter-notebook.readthedocs.io/en/stable/' }
        ]
      },
      {
        step: 2,
        title: 'Mathematics for ML',
        description: 'Linear algebra, calculus, probability, and statistics',
        resources: [
          { name: 'Mathematics for ML (Free Book)', url: 'https://mml-book.github.io/' },
          { name: 'Khan Academy Linear Algebra', url: 'https://www.khanacademy.org/math/linear-algebra' },
          { name: 'MIT OpenCourseWare Calculus', url: 'https://ocw.mit.edu/courses/mathematics/' }
        ]
      },
      {
        step: 3,
        title: 'Supervised Learning',
        description: 'Regression, classification, decision trees, and ensemble methods',
        resources: [
          { name: 'Scikit-learn User Guide', url: 'https://scikit-learn.org/stable/supervised_learning.html' },
          { name: 'Andrew Ng ML Course', url: 'https://www.coursera.org/learn/machine-learning' },
          { name: 'StatQuest ML Playlist', url: 'https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF' }
        ]
      },
      {
        step: 4,
        title: 'Unsupervised Learning',
        description: 'Clustering, dimensionality reduction, and association rules',
        resources: [
          { name: 'Scikit-learn Clustering', url: 'https://scikit-learn.org/stable/modules/clustering.html' },
          { name: 'PCA Explained Visually', url: 'https://setosa.io/ev/principal-component-analysis/' },
          { name: 'Google ML Clustering Course', url: 'https://developers.google.com/machine-learning/clustering' }
        ]
      },
      {
        step: 5,
        title: 'Deep Learning',
        description: 'Neural networks, CNNs, RNNs, and transformers',
        resources: [
          { name: 'Deep Learning Book (Free)', url: 'https://www.deeplearningbook.org/' },
          { name: 'Fast.ai Course', url: 'https://course.fast.ai/' },
          { name: 'TensorFlow Certification', url: 'https://www.tensorflow.org/certificate' }
        ]
      },
      {
        step: 6,
        title: 'ML Engineering & Deployment',
        description: 'Model deployment, MLOps, and production systems',
        resources: [
          { name: 'MLOps Guide by Google', url: 'https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning' },
          { name: 'Docker for Data Science', url: 'https://www.datacamp.com/tutorial/docker-for-data-science' },
          { name: 'AWS SageMaker Tutorials', url: 'https://aws.amazon.com/sagemaker/getting-started/' }
        ]
      }
    ],
    'python': [
      {
        step: 1,
        title: 'Python Basics',
        description: 'Learn syntax, variables, data types, and control structures',
        resources: [
          { name: 'Python.org Official Tutorial', url: 'https://docs.python.org/3/tutorial/' },
          { name: 'W3Schools Python Tutorial', url: 'https://www.w3schools.com/python/' },
          { name: 'Codecademy Python', url: 'https://www.codecademy.com/learn/learn-python-3' }
        ]
      },
      {
        step: 2,
        title: 'Data Structures',
        description: 'Master lists, tuples, dictionaries, sets, and strings',
        resources: [
          { name: 'Real Python Data Structures', url: 'https://realpython.com/python-data-structures/' },
          { name: 'GeeksforGeeks Python DS', url: 'https://www.geeksforgeeks.org/python-data-structures/' },
          { name: 'Python DS Documentation', url: 'https://docs.python.org/3/tutorial/datastructures.html' }
        ]
      },
      {
        step: 3,
        title: 'Object-Oriented Programming',
        description: 'Understand classes, objects, inheritance, and polymorphism',
        resources: [
          { name: 'Real Python OOP Tutorial', url: 'https://realpython.com/python3-object-oriented-programming/' },
          { name: 'Python OOP Documentation', url: 'https://docs.python.org/3/tutorial/classes.html' },
          { name: 'Corey Schafer OOP Series', url: 'https://www.youtube.com/watch?v=ZDa-Z5JzLYM' }
        ]
      },
      {
        step: 4,
        title: 'File Handling & Libraries',
        description: 'Work with files, modules, and popular Python libraries',
        resources: [
          { name: 'Python File Handling Guide', url: 'https://www.w3schools.com/python/python_file_handling.asp' },
          { name: 'Python Module Index', url: 'https://docs.python.org/3/py-modindex.html' },
          { name: 'PyPI - Python Packages', url: 'https://pypi.org/' }
        ]
      },
      {
        step: 5,
        title: 'Advanced Python',
        description: 'Learn decorators, generators, context managers, and async programming',
        resources: [
          { name: 'Real Python Advanced Tutorials', url: 'https://realpython.com/tutorials/advanced/' },
          { name: 'Python Async/Await', url: 'https://realpython.com/async-io-python/' },
          { name: 'Python Decorators Guide', url: 'https://realpython.com/primer-on-python-decorators/' }
        ]
      }
    ],
    'react': [
      {
        step: 1,
        title: 'React Fundamentals',
        description: 'Learn JSX, components, props, and state',
        resources: [
          { name: 'React Official Docs', url: 'https://react.dev/learn' },
          { name: 'React Tutorial', url: 'https://react.dev/learn/tutorial-tic-tac-toe' },
          { name: 'FreeCodeCamp React Course', url: 'https://www.freecodecamp.org/news/react-beginner-handbook/' }
        ]
      },
      {
        step: 2,
        title: 'React Hooks',
        description: 'Master useState, useEffect, useContext, and custom hooks',
        resources: [
          { name: 'React Hooks Documentation', url: 'https://react.dev/reference/react' },
          { name: 'useHooks Collection', url: 'https://usehooks.com/' },
          { name: 'React Hooks Tutorial', url: 'https://www.youtube.com/watch?v=O6P86uwfdR0' }
        ]
      },
      {
        step: 3,
        title: 'State Management',
        description: 'Learn Context API, Redux, and Zustand',
        resources: [
          { name: 'Redux Official Tutorial', url: 'https://redux.js.org/tutorials/essentials/part-1-overview-concepts' },
          { name: 'Context API Guide', url: 'https://react.dev/learn/passing-data-deeply-with-context' },
          { name: 'Zustand Documentation', url: 'https://docs.pmnd.rs/zustand/getting-started/introduction' }
        ]
      },
      {
        step: 4,
        title: 'React Router',
        description: 'Implement navigation and routing in React applications',
        resources: [
          { name: 'React Router Documentation', url: 'https://reactrouter.com/en/main/start/tutorial' },
          { name: 'React Router Tutorial', url: 'https://www.youtube.com/watch?v=Ul3y1LXxzdU' },
          { name: 'Routing Best Practices', url: 'https://blog.webdevsimplified.com/2022-07/react-router/' }
        ]
      },
      {
        step: 5,
        title: 'Advanced Patterns',
        description: 'Learn performance optimization, testing, and TypeScript',
        resources: [
          { name: 'React Performance', url: 'https://react.dev/learn/render-and-commit' },
          { name: 'React Testing Library', url: 'https://testing-library.com/docs/react-testing-library/intro/' },
          { name: 'React TypeScript Cheatsheet', url: 'https://react-typescript-cheatsheet.netlify.app/' }
        ]
      }
    ],
    'javascript': [
      {
        step: 1,
        title: 'JavaScript Basics',
        description: 'Learn syntax, variables, data types, and operators',
        resources: [
          { name: 'JavaScript.info Tutorial', url: 'https://javascript.info/' },
          { name: 'MDN JavaScript Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide' },
          { name: 'FreeCodeCamp JavaScript', url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/' }
        ]
      },
      {
        step: 2,
        title: 'DOM Manipulation',
        description: 'Learn to interact with HTML and CSS using JavaScript',
        resources: [
          { name: 'MDN DOM Introduction', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction' },
          { name: 'JavaScript DOM Tutorial', url: 'https://www.javascripttutorial.net/javascript-dom/' },
          { name: 'DOM Manipulation Course', url: 'https://www.youtube.com/watch?v=5fb2aPlgoys' }
        ]
      },
      {
        step: 3,
        title: 'ES6+ Features',
        description: 'Master arrow functions, destructuring, promises, and async/await',
        resources: [
          { name: 'ES6 Features Overview', url: 'https://github.com/lukehoban/es6features' },
          { name: 'JavaScript.info Modern Features', url: 'https://javascript.info/advanced-functions' },
          { name: 'ES6 Tutorial', url: 'https://www.youtube.com/watch?v=NCwa_xi0Uuc' }
        ]
      },
      {
        step: 4,
        title: 'Asynchronous JavaScript',
        description: 'Understand callbacks, promises, async/await, and fetch API',
        resources: [
          { name: 'MDN Async JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous' },
          { name: 'JavaScript Promises Guide', url: 'https://javascript.info/promise-basics' },
          { name: 'Async/Await Tutorial', url: 'https://www.youtube.com/watch?v=V_Kr9OSfDeU' }
        ]
      },
      {
        step: 5,
        title: 'Advanced Concepts',
        description: 'Learn closures, prototypes, event loop, and design patterns',
        resources: [
          { name: 'You Don\'t Know JS', url: 'https://github.com/getify/You-Dont-Know-JS' },
          { name: 'JavaScript Event Loop', url: 'https://www.youtube.com/watch?v=8aGhZQkoFbQ' },
          { name: 'JS Design Patterns', url: 'https://www.patterns.dev/posts/classic-design-patterns' }
        ]
      }
    ],
    'ai': [
      {
        step: 1,
        title: 'AI Fundamentals',
        description: 'Understand basic AI concepts, types, and applications',
        resources: [
          { name: 'Google AI Course', url: 'https://ai.google/education/' },
          { name: 'Elements of AI', url: 'https://www.elementsofai.com/' },
          { name: 'IBM AI Fundamentals', url: 'https://www.ibm.com/cloud/learn/artificial-intelligence' }
        ]
      },
      {
        step: 2,
        title: 'Machine Learning Basics',
        description: 'Learn supervised, unsupervised, and reinforcement learning',
        resources: [
          { name: 'Coursera ML by Andrew Ng', url: 'https://www.coursera.org/learn/machine-learning' },
          { name: 'Google ML Crash Course', url: 'https://developers.google.com/machine-learning/crash-course' },
          { name: 'Kaggle Learn ML', url: 'https://www.kaggle.com/learn/intro-to-machine-learning' }
        ]
      },
      {
        step: 3,
        title: 'Deep Learning',
        description: 'Explore neural networks, CNNs, RNNs, and transformers',
        resources: [
          { name: 'Deep Learning Specialization', url: 'https://www.coursera.org/specializations/deep-learning' },
          { name: 'Fast.ai Deep Learning', url: 'https://course.fast.ai/' },
          { name: 'Deep Learning Book', url: 'https://www.deeplearningbook.org/' }
        ]
      },
      {
        step: 4,
        title: 'Natural Language Processing',
        description: 'Learn text processing, transformers, and language models',
        resources: [
          { name: 'Hugging Face NLP Course', url: 'https://huggingface.co/learn/nlp-course/chapter1/1' },
          { name: 'Stanford NLP Course', url: 'https://web.stanford.edu/class/cs224n/' },
          { name: 'NLP with Python', url: 'https://realpython.com/nltk-nlp-python/' }
        ]
      },
      {
        step: 5,
        title: 'AI Applications & Ethics',
        description: 'Build AI projects and understand ethical implications',
        resources: [
          { name: 'OpenAI API Documentation', url: 'https://platform.openai.com/docs' },
          { name: 'AI Ethics Course', url: 'https://www.coursera.org/learn/ai-ethics' },
          { name: 'TensorFlow Projects', url: 'https://www.tensorflow.org/resources/learn-ml' }
        ]
      }
    ]
  };

  // Normalize skill name
  const normalizedSkill = skill.toLowerCase().trim();
  
  // Return specific template or generic one
  if (roadmapTemplates[normalizedSkill]) {
    return roadmapTemplates[normalizedSkill];
  }

  // Generic roadmap for any skill
  return [
    {
      step: 1,
      title: `Introduction to ${skill}`,
      description: `Learn the fundamentals and core concepts of ${skill}`,
      resources: [
        { name: 'Google Search for Tutorials', url: `https://www.google.com/search?q=${encodeURIComponent(skill + ' tutorial for beginners')}` },
        { name: 'YouTube Learning Videos', url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skill + ' tutorial')}` },
        { name: 'Coursera Courses', url: `https://www.coursera.org/search?query=${encodeURIComponent(skill)}` }
      ]
    },
    {
      step: 2,
      title: 'Beginner Projects',
      description: `Build simple projects to practice ${skill} basics`,
      resources: [
        { name: 'GitHub Project Ideas', url: `https://github.com/search?q=${encodeURIComponent(skill + ' beginner projects')}` },
        { name: 'Dev.to Articles', url: `https://dev.to/search?q=${encodeURIComponent(skill + ' projects')}` },
        { name: 'Medium Tutorials', url: `https://medium.com/search?q=${encodeURIComponent(skill + ' projects')}` }
      ]
    },
    {
      step: 3,
      title: 'Intermediate Concepts',
      description: `Dive deeper into advanced topics in ${skill}`,
      resources: [
        { name: 'Official Documentation', url: `https://www.google.com/search?q=${encodeURIComponent(skill + ' official documentation')}` },
        { name: 'Udemy Advanced Courses', url: `https://www.udemy.com/courses/search/?q=${encodeURIComponent(skill)}` },
        { name: 'Stack Overflow Q&A', url: `https://stackoverflow.com/questions/tagged/${encodeURIComponent(skill.replace(/\s+/g, '-').toLowerCase())}` }
      ]
    },
    {
      step: 4,
      title: 'Real-World Applications',
      description: `Work on practical, real-world projects using ${skill}`,
      resources: [
        { name: 'Kaggle Competitions', url: 'https://www.kaggle.com/competitions' },
        { name: 'Open Source Projects', url: `https://github.com/topics/${encodeURIComponent(skill.replace(/\s+/g, '-').toLowerCase())}` },
        { name: 'Reddit Communities', url: `https://www.reddit.com/search/?q=${encodeURIComponent(skill)}` }
      ]
    },
    {
      step: 5,
      title: 'Master Level',
      description: `Achieve expertise and stay updated with latest trends in ${skill}`,
      resources: [
        { name: 'Research Papers', url: `https://scholar.google.com/scholar?q=${encodeURIComponent(skill)}` },
        { name: 'Industry Blogs', url: `https://www.google.com/search?q=${encodeURIComponent(skill + ' best blogs')}` },
        { name: 'Professional Communities', url: `https://www.linkedin.com/search/results/groups/?keywords=${encodeURIComponent(skill)}` }
      ]
    }
  ];
};

// Routes
// Create a new roadmap
app.post('/api/roadmap', async (req, res) => {
  try {
    const { skill } = req.body;
    
    if (!skill) {
      return res.status(400).json({ error: 'Skill is required' });
    }

    const roadmapSteps = generateRoadmap(skill);
    
    const roadmap = new Roadmap({
      skill,
      roadmap: roadmapSteps
    });

    await roadmap.save();
    res.status(201).json(roadmap);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all roadmaps
app.get('/api/roadmaps', async (req, res) => {
  try {
    const roadmaps = await Roadmap.find().sort({ createdAt: -1 });
    res.json(roadmaps);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get a specific roadmap
app.get('/api/roadmap/:id', async (req, res) => {
  try {
    const roadmap = await Roadmap.findById(req.params.id);
    if (!roadmap) {
      return res.status(404).json({ error: 'Roadmap not found' });
    }
    res.json(roadmap);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update step completion
app.patch('/api/roadmap/:id/step/:stepNumber', async (req, res) => {
  try {
    const { id, stepNumber } = req.params;
    const { completed } = req.body;

    const roadmap = await Roadmap.findById(id);
    if (!roadmap) {
      return res.status(404).json({ error: 'Roadmap not found' });
    }

    const stepIndex = roadmap.roadmap.findIndex(s => s.step === parseInt(stepNumber));
    if (stepIndex === -1) {
      return res.status(404).json({ error: 'Step not found' });
    }

    roadmap.roadmap[stepIndex].completed = completed;
    await roadmap.save();

    res.json(roadmap);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a roadmap
app.delete('/api/roadmap/:id', async (req, res) => {
  try {
    const roadmap = await Roadmap.findByIdAndDelete(req.params.id);
    if (!roadmap) {
      return res.status(404).json({ error: 'Roadmap not found' });
    }
    res.json({ message: 'Roadmap deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});