const express = require('express');
const router = express.Router();

const caseStudies = require('../data/case-studies.json');
const mobileProjects = require('../data/mobile-projects.json');
const webProjects = require('../data/projects.json');
const journalArticles = require('../data/journal.json');
const publicArticles = journalArticles.filter(item => item.published !== false);

router.get('/work/:slug', (req, res) => {
  const project = caseStudies.find(item => item.slug === req.params.slug);
  if (!project) return res.status(404).render('not-found', { title: 'Project not found', description: 'The requested project could not be found.' });
  res.render('case-study', { title: `${project.title} — Faith Toluwanimi`, description: project.summary, project });
});

router.get('/web', (req, res) => {
  res.render('web', { title: 'Web projects — Faith Toluwanimi', description: 'A collection of web applications, experiments and product builds by Faith Toluwanimi.', projects: webProjects });
});

router.get('/mobile', (req, res) => {
  res.render('mobile', { title: 'Mobile development — Faith Toluwanimi', description: 'Flutter and Dart projects, prototypes and mobile engineering work.', projects: mobileProjects });
});

router.get('/journal', (req, res) => {
  res.render('journal', { title: 'Engineering journal — Faith Toluwanimi', description: 'Notes on backend engineering, product decisions and learning through building.', articles: publicArticles });
});

router.get('/journal/:slug', (req, res) => {
  const article = publicArticles.find(item => item.slug === req.params.slug);
  if (!article) return res.status(404).render('not-found', { title: 'Article not found', description: 'The requested article could not be found.' });
  res.render('article', { title: `${article.title} — Engineering journal`, description: article.excerpt, article });
});

module.exports = router;
