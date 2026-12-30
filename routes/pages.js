const express = require('express');
const router = express.Router();

const caseStudies = require('../data/case-studies.json');
const mobileProjects = require('../data/mobile-projects.json');
const journalArticles = require('../data/journal.json');
const publicArticles = journalArticles.filter(article => article.published !== false);

const caseStudyImages = {
  gitweaver: '/src/assets/images/case_gitweaver_studio_1798600291377.jpg',
  'wa-store': '/src/assets/images/case_wastore_commerce_1798600292113.jpg',
  'insight-ink': '/src/assets/images/case_insight_ink_1798600292373.jpg',
  asopay: '/src/assets/images/case_asopay_fintech_1798600293479.jpg'
};

router.get('/work/:slug', (req, res) => {
  const project = caseStudies.find(item => item.slug === req.params.slug);
  if (!project) return res.status(404).render('not-found', { title: 'Project not found', description: 'The requested project could not be found.' });
  res.render('case-study', {
    title: `${project.title} — Faith Toluwanimi`,
    description: project.summary,
    project,
    heroImage: caseStudyImages[project.slug] || ''
  });
});

router.get('/mobile', (req, res) => {
  res.render('mobile', {
    title: 'Mobile development — Faith Toluwanimi',
    description: 'Flutter and Dart projects, prototypes and mobile engineering work.',
    projects: mobileProjects
  });
});

router.get('/journal', (req, res) => {
  res.render('journal', {
    title: 'Engineering journal — Faith Toluwanimi',
    description: 'Notes on backend engineering, product decisions and learning through building.',
    articles: publicArticles
  });
});

router.get('/journal/:slug', (req, res) => {
  const article = publicArticles.find(item => item.slug === req.params.slug);
  if (!article) return res.status(404).render('not-found', { title: 'Article not found', description: 'The requested article could not be found.' });
  res.render('article', {
    title: `${article.title} — Engineering journal`,
    description: article.excerpt,
    article
  });
});

module.exports = router;
