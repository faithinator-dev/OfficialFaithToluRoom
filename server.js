require('dotenv').config();

const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

const journalArticles = require('./data/journal.json');
const caseStudies = require('./data/case-studies.json');

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public'), { index: false }));
app.use('/vendor/three', express.static(path.join(__dirname, 'node_modules/three')));
app.use('/src/assets', express.static(path.join(__dirname, 'src/assets')));

app.use('/api', require('./routes/contact'));
app.use('/api', require('./routes/chat'));
app.use('/api', require('./routes/projects'));
app.use('/admin', require('./routes/admin'));
app.use('/', require('./routes/pages'));

app.get('/', (req, res) => {
  const publicArticles = journalArticles.filter(article => article.published !== false).slice(0, 3);
  res.render('index', {
    title: 'Faith Toluwanimi — Frontend, Three.js & Webflow Developer',
    description: 'Portfolio of Faith Toluwanimi — building fast, tactile web experiences with Three.js, Webflow, lightweight HTML/CSS, and Node.js for recruiters, agencies, and brands.',
    year: new Date().getFullYear(),
    articles: publicArticles,
    caseStudyCount: caseStudies.length
  });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'API endpoint not found.' }));
app.use((req, res) => res.status(404).render('not-found', {
  title: 'Page not found — Faith Toluwanimi',
  description: 'The requested page could not be found. Return to the main portfolio studio.'
}));

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => console.log(`Portfolio running at http://localhost:${PORT}`));
}

module.exports = app;
