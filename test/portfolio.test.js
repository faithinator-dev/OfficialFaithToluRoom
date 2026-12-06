const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');

async function withServer(run) {
  const server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  const address = server.address();
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

test('homepage renders the portfolio', async () => {
  await withServer(async base => {
    const response = await fetch(base);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /Faith/);
    assert.match(html, /engineering journal/i);
    assert.match(html, /https:\/\/x\.com\/Faithinato38775/);
  });
});

test('project case studies render known slugs and reject unknown slugs', async () => {
  await withServer(async base => {
    const response = await fetch(`${base}/work/gitweaver`);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /Gitweaver/);
    const missing = await fetch(`${base}/work/not-a-real-project`);
    assert.equal(missing.status, 404);
  });
});

test('web project directory renders every listed project', async () => {
  await withServer(async base => {
    const response = await fetch(`${base}/web`);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /Insight-Ink/);
    assert.match(html, /Gitweaver/);
    assert.match(html, /AsoPay/);
    assert.match(html, /Source code/);
  });
});

test('mobile and journal pages render', async () => {
  await withServer(async base => {
    const mobile = await fetch(`${base}/mobile`);
    assert.equal(mobile.status, 200);
    assert.match(await mobile.text(), /FitLife Gym Management/);
    const journal = await fetch(`${base}/journal`);
    assert.equal(journal.status, 200);
    assert.match(await journal.text(), /engineering journal/i);
    const article = await fetch(`${base}/journal/thinking-about-payment-states`);
    assert.equal(article.status, 200);
    assert.match(await article.text(), /payment states/i);
  });
});

test('projects API returns a JSON array', async () => {
  await withServer(async base => {
    const response = await fetch(`${base}/api/projects`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /application/);
    const projects = await response.json();
    assert.ok(Array.isArray(projects));
    assert.ok(projects.some(project => project.id === 'asopay'));
  });
});

test('journal admin route is private and not indexed', async () => {
  await withServer(async base => {
    const response = await fetch(`${base}/admin`);
    assert.ok(response.status === 200 || response.status === 503);
    const html = await response.text();
    assert.match(html, /noindex,nofollow/);
    assert.match(html, /journal admin/i);
  });
});
