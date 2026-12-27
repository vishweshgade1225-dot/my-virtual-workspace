import type { Portfolio } from './types.ts'

/* ╔══════════════════════════════════════════════════════════════════════╗
   ║  EVERYTHING ABOUT YOU LIVES IN THIS FILE.                            ║
   ║  Edit it and the 3D room, the classic site, the terminal, the robot  ║
   ║  and the generated résumé all update. No scene code to touch.        ║
   ║                                                                      ║
   ║  Search for  ✏️ ADD  to find what still needs your input.            ║
   ╚══════════════════════════════════════════════════════════════════════╝ */

const repo = (name: string) => `https://github.com/vishweshgade1225-dot/${name}`

export const portfolio: Portfolio = {
  // ── Identity ─────────────────────────────────────────────────────────
  name: 'Vishwesh Gade',
  initials: 'VG',
  title: 'AI/ML student & developer',
  roles: ['AI & ML student', 'Data analytics builder', 'Web developer'],
  headline: 'I turn messy data and half-formed ideas into things people can use.',
  intro:
    'Computer Science student specialising in AI and Machine Learning at SR University. I build models, dashboards and websites, and I like the overlap between all three.',

  about: [
    'Building things on the web has never felt like homework to me. It’s just how I make sense of ideas: sketch it, code it, ship it.',
    'I’m pursuing a B.Tech in Computer Science Engineering with a specialisation in Artificial Intelligence and Machine Learning. My interests run from natural language processing and computer vision to data analytics and web development.',
    'Lately I’ve been asking business questions of real and synthetic data, like how many fraud alerts a team should actually review, and turning the answers into dashboards anyone can open.',
  ],
  journey: [
    { when: '2023', what: 'Started Intermediate at Resonance Junior College' },
    { when: '2025', what: 'Began B.Tech CSE (AI & ML) at SR University' },
    { when: '2026', what: 'Completed AI internships at 1Stop.ai and InternVision, shipped TensorFlow and cloud projects, and took part in Smart India Hackathon' },
    { when: 'Now', what: 'Building analytics case studies with Snowflake, DuckDB and Power BI' },
  ],
  goals: [
    'Land an internship where models meet real users',
    'Go deeper into deep learning and LLM applications',
    'Keep building fast, well-made websites for small businesses',
  ],
  interests: ['Machine learning', 'Natural language processing', 'Computer vision', 'Data analytics', 'Web development', 'Hackathons'],

  /** The coffee mug picks one of these at random. Keep them true! */
  funFacts: [
    'My portfolio once listed “∞ cups of chai” as an official statistic. I stand by it.',
    'SORTNEXUS AI contains no AI at all. The name was just too good to waste.',
    'I taught a model to recognise 24 Indian monuments, from Charminar to the Taj Mahal.',
    'I led a five-person team using operating-system semaphores to stop students double-booking lab equipment.',
    'My fraud detection study ends with a staffing question, not an accuracy score.',
    'My idea of a good explanation: sketch it, code it, ship it.',
  ],

  /** Portrait in /public/profile, roughly 3:4. '' shows an illustrated placeholder. */
  profileImage: '/profile/vishwesh.webp',

  availability: { open: true, label: 'Open to internships & freelance' },

  // ── Contact ──────────────────────────────────────────────────────────
  email: 'vishweshgade1225@gmail.com',
  githubUsername: 'vishweshgade1225-dot',
  social: {
    github: 'https://github.com/vishweshgade1225-dot',
    linkedin: 'https://www.linkedin.com/in/vishwesh-gade-08219b385/',
  },
  /** 'formspree' uses your existing form. Switch to 'netlify' to use Netlify Forms once deployed there. */
  contactForm: { provider: 'formspree', endpoint: 'https://formspree.io/f/maenngnl' },

  /** `npm run resume` regenerates this PDF from this file.
   *  Approved as is, so regenerating needs: npm run resume -- --force. To use your own PDF, replace /public/resume.pdf. */
  resume: { path: '/resume.pdf', fileName: 'Vishwesh-Gade-Resume.pdf', isDraft: false },

  // ── Skills ───────────────────────────────────────────────────────────
  // Related projects are matched automatically through each project's `tech`.
  skills: [
    { id: 'languages', label: 'Languages', blurb: 'What I think in', skills: ['Python', 'SQL', 'JavaScript', 'C'] },
    {
      id: 'ai',
      label: 'AI & Machine Learning',
      blurb: 'Models, text and vision',
      skills: ['TensorFlow', 'Scikit-learn', 'OpenCV', 'EfficientNet', 'NLP', 'Hugging Face', 'Google Gemini'],
    },
    {
      id: 'data',
      label: 'Data & Analytics',
      blurb: 'From raw rows to decisions',
      skills: ['Snowflake', 'DuckDB', 'Power BI', 'Pandas', 'NumPy', 'Streamlit', 'Plotly'],
    },
    { id: 'web', label: 'Web', blurb: 'Interfaces people enjoy', skills: ['React', 'HTML', 'CSS', 'Vite', 'Flask', 'Supabase'] },
    { id: 'cloud', label: 'Cloud', blurb: 'Getting it online', skills: ['AWS Lambda', 'DynamoDB', 'API Gateway', 'AWS EC2'] },
    { id: 'tools', label: 'Tools', blurb: 'Always open', skills: ['Git', 'GitHub', 'VS Code', 'Google Colab', 'Jupyter'] },
  ],

  // ── Projects ─────────────────────────────────────────────────────────
  // Every number below comes from the linked repository's own README.
  projects: [
    {
      id: 'fraud-review',
      title: 'Credit Card Fraud Review',
      tagline: 'How many alerts should analysts actually check?',
      category: 'Data & Analytics',
      year: '2026',
      featured: true,
      summary:
        'A backtest on 92,576 transactions that compares what a fraud team gains, and what it costs them, as the hourly review queue grows.',
      problem:
        'Fraud models are usually judged on accuracy, but a team has limited hours. The useful question is what a bigger review queue buys.',
      process: [
        'Trained weighted and unweighted logistic regression on hours 0–23 and compared them with ranking by amount.',
        'Selected the model on a separate validation window, then evaluated once on a 12-hour holdout.',
        'Ranked transactions per hour in DuckDB SQL and tested eight review limits.',
        'Published an offline interactive dashboard, a Power BI report and Snowflake verification SQL.',
      ],
      results: [
        'Going from 5 to 10 reviews an hour surfaced 26 more fraud cases, for 34 extra false alerts.',
        'At 10 reviews an hour: 59.2% precision and 61.7% recall.',
        'ROC AUC of 0.9459 on the holdout.',
      ],
      tech: ['Python', 'NumPy', 'DuckDB', 'SQL', 'Snowflake', 'Power BI'],
      screenshots: [
        { src: '/projects/fraud-1.webp', caption: 'Five reviews per hour' },
        { src: '/projects/fraud-2.webp', caption: 'Ten reviews per hour, with every budget compared' },
      ],
      github: repo('credit-card-fraud-detection'),
    },
    {
      id: 'labos',
      title: 'LabOS',
      tagline: 'Lab equipment booking, powered by semaphores',
      category: 'Systems',
      year: '2026',
      featured: true,
      role: 'Team lead and system architect, team of five',
      summary:
        'A Flask dashboard for booking engineering lab equipment that uses operating-system ideas to make double booking impossible.',
      problem: 'Share limited lab equipment fairly, without paper registers or two students being handed the same unit.',
      process: [
        'Modelled each equipment type as a bounded semaphore guarded by a shared lock.',
        'Queued extra requests first-in, first-out and gave returned units to the next student in line.',
        'Exposed booking, return and status endpoints in Flask behind a live dashboard.',
      ],
      results: ['Concurrency test: 10 simultaneous requests for 2 units gave 2 allocations, 8 queued and no overbooking.'],
      tech: ['Python', 'Flask', 'HTML', 'CSS', 'JavaScript'],
      screenshots: [{ src: '/projects/labos.webp', caption: 'Equipment availability dashboard' }],
      github: repo('Engineering-Laboratory-Equipment-Allocation-System'),
      demo: 'https://labos-equipment-allocation.onrender.com/',
      note: 'The free host sleeps when idle, so the first visit can take about a minute.',
    },
    {
      id: 'sortnexus',
      title: 'SORTNEXUS AI',
      tagline: 'Ten sorting algorithms, raced and benchmarked',
      category: 'Web',
      year: '2026',
      featured: true,
      summary:
        'An offline visualiser that animates, races and benchmarks 10 classic sorting algorithms, with step-by-step lessons.',
      problem: 'Static diagrams hide how sorting algorithms actually behave.',
      process: [
        'Instrumented 10 algorithms so that every comparison, swap and write is recorded.',
        'Played the recording back on canvas with step, speed and head-to-head controls.',
        'Added benchmarks, CSV export and a learning section, with no frameworks.',
      ],
      tech: ['JavaScript', 'HTML', 'CSS', 'Canvas'],
      screenshots: [{ src: '/projects/sortnexus.webp', caption: 'The sorting arena' }],
      github: repo('SORTNEXUS-AI'),
      demo: 'https://vishweshgade1225-dot.github.io/SORTNEXUS-AI/',
      note: '“AI” is part of the name. It does not use machine learning.',
    },
    {
      id: 'loan-risk',
      title: 'Loan Default Risk',
      tagline: 'How much principal is tied to defaults?',
      category: 'Data & Analytics',
      year: '2026',
      featured: true,
      summary: 'Explores 255,347 loans by size, purpose and interest rate to show where default exposure concentrates.',
      problem: 'Counting defaults says how often loans fail, not how much money is involved. Portfolio teams need both.',
      process: [
        'Aggregated default frequency and original principal by size, purpose and rate band.',
        'Checked that the interest-rate pattern held within every loan size band.',
        'Built an offline dashboard and a Power BI report on 60 aggregate rows.',
      ],
      results: [
        '11.61% of loans were flagged in default, carrying 13.15% of original principal.',
        'The largest loans were 30.75% of records but 59.35% of principal linked to defaults.',
      ],
      tech: ['Python', 'DuckDB', 'SQL', 'Snowflake', 'Power BI'],
      screenshots: [
        { src: '/projects/loan-1.webp', caption: 'Portfolio overview' },
        { src: '/projects/loan-2.webp', caption: 'Business-purpose loans' },
      ],
      github: repo('loan-default-risk-analysis'),
    },
    {
      id: 'stock-portfolio',
      title: 'Stock Portfolio Analysis',
      tagline: 'Did equal industry weights beat the market?',
      category: 'Data & Analytics',
      year: '2026',
      summary: 'Compares a portfolio split evenly across 12 US industries with the broad market, from 2016 through 2025.',
      problem: 'Spreading money evenly held up better in 2022. One good year doesn’t show whether it paid off over a decade.',
      process: [
        'Built both monthly return series from the Kenneth R. French Data Library, each starting with $10,000.',
        'Measured growth, volatility, drawdown and Sharpe ratio over the same 120 months.',
        'Built an offline dashboard and a Power BI report, then cross-checked annual returns in DuckDB and Snowflake.',
      ],
      results: [
        'The even split lost 12.71% in 2022, against 19.87% for the market.',
        'Over ten years the market still finished $5,852.04 ahead: $39,574.11 against $33,722.07.',
      ],
      tech: ['Python', 'Pandas', 'DuckDB', 'SQL', 'Snowflake', 'Power BI'],
      screenshots: [
        { src: '/projects/stock-1.webp', caption: 'Growth of $10,000' },
        { src: '/projects/stock-2.webp', caption: 'Declines from the previous peak' },
      ],
      github: repo('stock-market-portfolio-analysis'),
      note: 'A historical simulation without fees, taxes or trading costs. Not investment advice.',
    },
    {
      id: 'churn',
      title: 'Bank Customer Churn',
      tagline: 'Where should a retention team start?',
      category: 'Data & Analytics',
      year: '2026',
      summary: 'France and Germany lost almost the same number of customers, but Germany had half as many to lose.',
      problem: 'Raw exit counts suggested similar workloads in two markets. The rates told a different story.',
      process: [
        'Compared 10,000 customer records by market, product count and activity.',
        'Ranked customer groups by how many people left, not only by percentage.',
        'Proposed a randomised pilot instead of claiming cause from a snapshot.',
      ],
      results: [
        'Germany’s exit rate was 32.44% against 16.15% in France.',
        'Inactive customers with one product were 25.21% of customers and 45.36% of exits.',
      ],
      tech: ['Python', 'SQL', 'DuckDB', 'Power BI'],
      screenshots: [
        { src: '/projects/churn-1.webp', caption: 'All markets' },
        { src: '/projects/churn-2.webp', caption: 'Germany' },
      ],
      github: repo('bank-customer-churn-analysis'),
      note: 'Uses a public benchmark dataset.',
    },
    {
      id: 'reconciliation',
      title: 'Transaction Reconciliation',
      tagline: 'Can Finance close the month?',
      category: 'Data & Analytics',
      year: '2026',
      summary: 'Reconciles 46,557 payment and ledger rows and traces a $3,682.53 gap to individual payments.',
      problem: 'A small net difference can hide large offsetting errors. Finance needs the cases, not just the total.',
      process: [
        'Grouped ledger entries by reference before joining, so duplicates could not inflate captured amounts.',
        'Classified every exception and gave each one a first action.',
        'Built a searchable exception queue and an independent Python check.',
      ],
      results: ['22,270 of 22,509 captured payments matched exactly (98.94%).', '307 cases prioritised for investigation.'],
      tech: ['Snowflake', 'SQL', 'Python', 'DuckDB', 'Pandas', 'Power BI'],
      screenshots: [
        { src: '/projects/recon-1.webp', caption: 'Match rate and exceptions by cause' },
        { src: '/projects/recon-2.webp', caption: 'Investigation queue' },
      ],
      github: repo('banking-transaction-reconciliation'),
      note: 'Uses synthetic data for a fictional bank.',
    },
    {
      id: 'data-quality',
      title: 'Financial Data Quality',
      tagline: 'Is today’s breakdown safe to publish?',
      category: 'Data & Analytics',
      year: '2026',
      summary: 'Daily quality monitoring that turns missing payment channels into a pass, warn or hold decision.',
      problem: 'A monthly completeness figure of 99.78% can hide the two days when a report should not go out.',
      process: [
        'Wrote rule checks in SQL across 46,557 payment and ledger rows.',
        'Set daily thresholds and compared them before rounding.',
        'Linked every flag to a searchable investigation queue.',
      ],
      results: ['30 days classified: 5 pass, 23 warn and 2 hold.'],
      tech: ['Snowflake', 'SQL', 'Python', 'Pandas', 'DuckDB', 'Power BI'],
      screenshots: [
        { src: '/projects/quality-1.webp', caption: 'November overview' },
        { src: '/projects/quality-2.webp', caption: 'Investigating a hold day' },
      ],
      github: repo('financial-data-quality-monitoring'),
      note: 'Synthetic data, developed with AI assistance.',
    },
    {
      id: 'iot',
      title: 'IoT Environment Monitor',
      tagline: 'Serverless sensor pipeline on AWS',
      category: 'Data & Analytics',
      year: '2026',
      featured: true,
      role: 'Team project',
      summary: 'A Streamlit dashboard for simulated temperature, humidity, air quality and CO₂ readings, served through AWS.',
      problem: 'Watch environmental conditions, follow trends and spot potentially unsafe readings.',
      process: [
        'EventBridge Scheduler triggers a Lambda function that generates readings.',
        'Readings are stored in DynamoDB and served through API Gateway.',
        'Streamlit charts the data, raises threshold alerts and exports CSV.',
      ],
      tech: ['Python', 'Streamlit', 'Pandas', 'Plotly', 'AWS Lambda', 'DynamoDB', 'API Gateway'],
      screenshots: [{ src: '/projects/iot.webp', caption: 'Dashboard running on demo data' }],
      github: repo('IoT-Environmental-Monitoring-Dashboard'),
      note: 'Sensor readings are simulated.',
    },
    {
      id: 'text-classification',
      title: 'Spam Text Classifier',
      tagline: 'Spam or not, from raw text to prediction',
      category: 'AI & ML',
      year: '2026',
      featured: true,
      summary: 'A TensorFlow model that labels messages as spam or not spam, from preprocessing through to unseen text.',
      problem: 'Label new, unseen messages without someone reading each one.',
      process: [
        'Split a labelled message dataset 80/20 into training and test sets.',
        'Turned text into integer sequences with a TextVectorization layer.',
        'Trained an embedding, average pooling and dense network with binary cross-entropy.',
      ],
      tech: ['Python', 'TensorFlow', 'NLP', 'Scikit-learn', 'Jupyter'],
      screenshots: [{ src: '/projects/text-loss.webp', caption: 'Training and validation loss over five epochs' }],
      github: repo('Text-Classification-using-TensorFlow'),
    },
    {
      id: 'object-detection',
      title: 'Vehicle Detection',
      tagline: 'Finding cars on the road with MobileNetV2',
      category: 'AI & ML',
      year: '2026',
      summary: 'Locates vehicles in road images with bounding boxes, using transfer learning and OpenCV.',
      problem: 'Identify where a vehicle is in an image and show it clearly.',
      process: [
        'Drew the dataset’s bounding boxes with OpenCV to check the labels first.',
        'Added a small regression head for four box coordinates to a frozen MobileNetV2.',
        'Trained with mean squared error, then saved, reloaded and ran predictions.',
      ],
      tech: ['Python', 'TensorFlow', 'OpenCV', 'NumPy', 'Google Colab'],
      screenshots: [
        { src: '/projects/detection-annotation.webp', caption: 'A dataset label drawn with OpenCV (not a model prediction)' },
        { src: '/projects/detection-original.webp', caption: 'The original road image' },
      ],
      github: repo('Object-Detection-TensorFlow'),
    },
    {
      id: 'landmarks',
      title: 'Indian Landmark Recognition',
      tagline: '24 monuments, one EfficientNet',
      category: 'AI & ML',
      year: '2026',
      summary: 'Classifies photos of 24 Indian monuments using transfer learning on EfficientNetB0.',
      problem: 'Recognise which Indian monument appears in a photo.',
      process: [
        'Loaded image folders for 24 monuments and removed a corrupt file.',
        'Added a dropout and softmax head to a frozen, pretrained EfficientNetB0.',
        'Trained for five epochs and plotted accuracy and loss.',
      ],
      tech: ['Python', 'TensorFlow', 'EfficientNet', 'Google Colab'],
      screenshots: [{ src: '/projects/landmark-1.webp', caption: 'Training log' }],
      github: repo('Landmark-Detection-Using-TensorFlow'),
    },
    {
      id: 'smartsupport',
      title: 'SmartSupport AI',
      tagline: 'Customer support in one conversation',
      category: 'AI & ML',
      year: '2026',
      summary: 'A support chatbot built on Google Gemini that handles order tracking, refunds, shipping questions and tickets.',
      problem: 'Answer common support requests through a single conversational interface.',
      process: [
        'Built a chat interface in Streamlit with session history.',
        'Connected Google Gemini, with the key kept in an environment file.',
        'Backed order, refund, shipping and ticket flows with demo JSON data.',
      ],
      tech: ['Python', 'Streamlit', 'Google Gemini', 'NLP'],
      github: repo('SmartSupport-AI'),
      note: 'Uses fictional orders and customers.',
    },
    {
      id: 'sasrart',
      title: 'SASRART Storefront',
      tagline: 'A shop window for handmade art and jewellery',
      category: 'Web',
      year: '2026',
      summary: 'A storefront for an independent artist, with WhatsApp enquiries and a private dashboard she can run without code.',
      problem: 'Let an artist manage products, photos and text herself, without touching code or handling payments.',
      process: [
        'Built the public site in React with filterable, shareable collections.',
        'Put products, categories and content behind a Supabase-backed owner dashboard.',
        'Protected every write with Row Level Security, not just hidden buttons.',
      ],
      tech: ['React', 'Vite', 'JavaScript', 'CSS', 'Supabase', 'SQL'],
      github: repo('sasrart'),
      demo: 'https://vishweshgade1225-dot.github.io/sasrart/',
      note: 'Currently showing demo products.',
    },
    {
      id: 'iris',
      title: 'Iris Classification',
      tagline: 'The classic, done properly',
      category: 'AI & ML',
      year: '2026',
      summary: 'Logistic regression on the Iris dataset with exploration, a stratified split and full evaluation.',
      process: [
        'Explored the data and checked for missing values.',
        'Split 70/30, stratified by species.',
        'Reviewed precision, recall and the confusion matrix.',
      ],
      results: ['93.3% accuracy on a 45-sample test set.'],
      tech: ['Python', 'Scikit-learn', 'Pandas', 'Jupyter'],
      github: repo('Machine-Learning-Minor-Projects'),
    },
  ],

  // ── Experience ───────────────────────────────────────────────────────
  experience: [
    {
      id: 'freelance',
      company: 'Freelance',
      role: 'Web Developer',
      period: '2025 – Present',
      kind: 'Freelance',
      summary: 'Responsive websites for local businesses and personal brands.',
      responsibilities: [
        'Design and build fast, responsive sites from first sketch to launch.',
        'Turn a brand’s personality into a clear, bold layout.',
      ],
      tech: ['HTML', 'CSS', 'JavaScript', 'React'],
    },
    {
      id: 'internvision',
      company: 'InternVision',
      role: 'AI Intern',
      period: 'Jun – Aug 2026',
      kind: 'Internship',
      summary: 'Hands-on Python-based machine learning development.',
      responsibilities: [
        'Implemented machine learning concepts in practical problem scenarios.',
        'Applied programming, debugging and analytical skills.',
        'Recommended by the founders for “strong problem-solving abilities, attention to detail, and a willingness to learn.”',
      ],
      tech: ['Python'],
    },
    {
      id: '1stop',
      company: '1Stop.ai',
      role: 'AI Intern',
      period: 'Apr – Jun 2026',
      kind: 'Internship',
      summary: 'Practical AI and machine learning assignments in Python.',
      responsibilities: [
        'Worked on practical AI and machine learning assignments using Python.',
        'Applied data preparation, model development, testing and evaluation techniques.',
        'Completed three projects: text classification with TensorFlow, object detection using TensorFlow, and landmark detection.',
      ],
      tech: ['Python', 'TensorFlow', 'Scikit-learn'],
    },
    {
      id: 'sih',
      company: 'Smart India Hackathon',
      role: 'Participant',
      period: '2026',
      kind: 'Hackathon',
      summary: 'Contributed to an AI-powered Career & Skill Intelligence Platform.',
      responsibilities: ['Took part in technical ideation and team problem-solving.', 'Contributed to developing the AI-powered platform.'],
      tech: ['Python'],
    },
  ],

  // ── Education (each entry becomes a book on the shelf) ───────────────
  education: [
    {
      id: 'sru',
      institution: 'SR University',
      degree: 'B.Tech, Computer Science Engineering (AI & ML)',
      period: '2025 – 2029',
      coursework: [], // ✏️ ADD your actual courses, e.g. ['Operating Systems', 'Machine Learning']
      fundamentals: ['Object-Oriented Programming', 'Problem Solving', 'Algorithmic Thinking', 'Debugging', 'Computer Networks', 'TCP/IP Fundamentals', 'CRC and Error Detection'],
      relatedProjects: ['labos', 'iot'],
      bookColor: '#3d6be0',
      spine: 'SR UNIVERSITY',
    },
    {
      id: 'resonance',
      institution: 'Resonance Junior College',
      degree: 'Intermediate',
      period: '2023 – 2025',
      detail: 'Percentage: 83%',
      bookColor: '#c9782e',
      spine: 'RESONANCE',
    },
  ],

  // ── Certifications (each entry becomes a frame on the wall, up to 5) ─
  // The first two hang at eye level, the rest in the row above.
  certifications: [
    {
      id: 'internvision-internship',
      title: 'Artificial Intelligence Internship',
      issuer: 'InternVision',
      date: '22 June – 21 August 2026',
      credentialUrl: '',
      credentialId: '1224INTV06051',
      image: '/certificates/internvision-internship.webp',
    },
    {
      id: '1stop-internship',
      title: 'Artificial Intelligence Internship',
      issuer: '1Stop.ai',
      date: '10 April – 10 June 2026',
      credentialUrl: 'https://www.1stop.ai/verify-qrcode/ZwasmhelM5',
      image: '/certificates/1stop-internship.webp',
    },
    {
      id: '1stop-projects',
      title: 'AI Project Completion',
      issuer: '1Stop.ai',
      date: '13 June 2026',
      credentialUrl: 'https://www.1stop.ai/verify-qrcode/ZwasmhelM5',
      image: '/certificates/1stop-projects.webp',
    },
    {
      id: '1stop-participation',
      title: 'Artificial Intelligence Program',
      issuer: '1Stop.ai',
      date: '15 June 2026',
      credentialUrl: 'https://www.1stop.ai/verify-qrcode/ZwasmhelM5',
      image: '/certificates/1stop-participation.webp',
    },
    {
      id: 'internvision-training',
      title: 'Industrial Training in AI',
      issuer: 'InternVision',
      date: '', // the certificate itself carries no date
      credentialUrl: '',
      credentialId: '1224INTV06051',
      image: '/certificates/internvision-training.webp',
    },
  ],
}

export const projectById = (id: string) => portfolio.projects.find((p) => p.id === id)
export const projectsForSkill = (skill: string) => portfolio.projects.filter((p) => p.tech.includes(skill))
