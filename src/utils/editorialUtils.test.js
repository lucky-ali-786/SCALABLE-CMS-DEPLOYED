import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateReadingTime,
  extractExcerpt,
  getPacingBucket,
  filterStoriesByPacing,
  filterStoriesByQuery,
  slugTransform,
  parseOtpPaste,
  suggestTagsLocally,
  refineHeadlineLocally,
  isValidEmail,
} from './editorialUtils.js';

test('calculateReadingTime estimates minutes accurately from HTML content', () => {
  const shortHtml = '<p>Hello world this is a short note.</p>';
  assert.equal(calculateReadingTime(shortHtml), 1);

  const longWords = Array.from({ length: 1050 }, (_, i) => `word${i}`).join(' ');
  assert.equal(calculateReadingTime(`<p>${longWords}</p>`), 5);
  assert.equal(calculateReadingTime(shortHtml, 12), 12);
});

test('extractExcerpt strips HTML and respects maxLength without splitting words awkwardly', () => {
  const excerpt = extractExcerpt('<h2>Heading</h2><p>Independent publishing thrives when reading feels calm and intentional.</p>', 48);
  assert.ok(!excerpt.includes('<'));
  assert.ok(excerpt.endsWith('…'));
  assert.ok(excerpt.length <= 50);
});

test('getPacingBucket and filterStoriesByPacing classify stories accurately', () => {
  assert.equal(getPacingBucket(2), 'quick');
  assert.equal(getPacingBucket(5), 'brief');
  assert.equal(getPacingBucket(10), 'deep');
  assert.equal(getPacingBucket(16), 'longform');

  const stories = [
    { _id: '1', readTime: 2, title: 'Quick Note' },
    { _id: '2', readTime: 5, title: 'Brief Essay' },
    { _id: '3', readTime: 10, title: 'Deep Study' },
    { _id: '4', readTime: 16, title: 'Long Monograph' },
  ];

  assert.equal(filterStoriesByPacing(stories, 'quick').length, 1);
  assert.equal(filterStoriesByPacing(stories, 'brief')[0]._id, '2');
  assert.equal(filterStoriesByPacing(stories, 'deep')[0]._id, '3');
  assert.equal(filterStoriesByPacing(stories, 'longform')[0]._id, '4');
  assert.equal(filterStoriesByPacing(stories, 'all').length, 4);
});

test('filterStoriesByQuery filters by topic and search keyword', () => {
  const stories = [
    { _id: '1', title: 'Quiet Typography', topic: 'Design', authorName: 'Clara', tags: ['Typography'] },
    { _id: '2', title: 'Distributed Queues', topic: 'Engineering', authorName: 'Devon', tags: ['Systems'] },
  ];
  assert.equal(filterStoriesByQuery(stories, 'typography', 'All').length, 1);
  assert.equal(filterStoriesByQuery(stories, '', 'Engineering').length, 1);
  assert.equal(filterStoriesByQuery(stories, 'clara', 'Engineering').length, 0);
});

test('slugTransform normalizes titles into clean URL slugs', () => {
  assert.equal(slugTransform('  Why Quiet Software Wins!  '), 'why-quiet-software-wins');
  assert.equal(slugTransform('Design & Craft: 2026'), 'design-craft-2026');
});

test('parseOtpPaste extracts exactly 6 numeric digits', () => {
  assert.deepEqual(parseOtpPaste('482-910'), ['4', '8', '2', '9', '1', '0']);
  assert.deepEqual(parseOtpPaste('12ab3'), ['1', '2', '3', '', '', '']);
});

test('writing assist helpers return sensible tags and headlines', () => {
  const tags = suggestTagsLocally('Designing Calm Typography Systems', '<p>Good software respects the reader.</p>');
  assert.ok(tags.includes('Typography'));
  assert.ok(tags.includes('Systems'));
  assert.equal(refineHeadlineLocally('how to build calm tools.', 'concise'), 'Build calm tools');
});

test('isValidEmail accepts modern TLDs and plus aliases while rejecting invalid strings', () => {
  assert.equal(isValidEmail('writer@studio.design'), true);
  assert.equal(isValidEmail('name+newsletter@company.tech'), true);
  assert.equal(isValidEmail('  reader@nexus.io  '), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('missing@domain'), false);
  assert.equal(isValidEmail('bad@domain.c'), false);
});
