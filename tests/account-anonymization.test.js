import test from 'node:test';
import assert from 'node:assert/strict';
import { anonymizeMemberData } from '../api/_privacy-v2.js';

test('account deletion anonymizes event ownership, poll actors, chat identities and financial audit actors', () => {
  const source = {
    events: [{
      hostSub: 'subject-maya',
      hostName: 'Maya',
      polls: [{ createdBy: 'Maya', closedBy: 'Maya', finalizedBy: 'Maya' }],
      expenses: [{ by: 'Maya', updatedBy: 'Maya', audit: [{ by: 'Maya' }] }],
      pays: [{ reviewedBy: 'Maya', modifiedBy: 'Maya', deletedBy: 'Maya' }]
    }],
    chat: [{ n: 'Maya', senderId: 'subject-maya', deletedBy: 'Maya' }],
    profiles: { Maya: { avatar: '🙂', allergies: 'Peanuts' }, Noah: { avatar: '🎲' } },
    reviews: { Maya: { stars: 5 } },
    alerts: { 'u:maya': ['An alert'] },
    chatReads: { 'u:maya': 123 },
    menu: [{ orders: ['Maya', 'Noah'] }],
    pollVotes: [{ votes: ['Maya', 'Noah'] }],
    rsvp: [{ n: 'Maya', s: 'going', diet: 'Peanut allergy' }, { n: 'Noah', s: 'going', diet: 'Vegetarian' }]
  };

  const cleaned = anonymizeMemberData(source, 'subject-maya', 'Maya');
  assert.equal(cleaned.events[0].hostSub, 'former-member');
  assert.equal(cleaned.events[0].hostName, 'Former member');
  assert.equal(cleaned.events[0].polls[0].createdBy, 'Former member');
  assert.equal(cleaned.events[0].polls[0].closedBy, 'Former member');
  assert.equal(cleaned.events[0].polls[0].finalizedBy, 'Former member');
  assert.equal(cleaned.events[0].expenses[0].updatedBy, 'Former member');
  assert.equal(cleaned.events[0].expenses[0].audit[0].by, 'Former member');
  assert.equal(cleaned.events[0].pays[0].reviewedBy, 'Former member');
  assert.equal(cleaned.events[0].pays[0].modifiedBy, 'Former member');
  assert.equal(cleaned.events[0].pays[0].deletedBy, 'Former member');
  assert.equal(cleaned.chat[0].n, 'Former member');
  assert.equal(cleaned.chat[0].senderId, 'former-member');
  assert.equal(cleaned.chat[0].deletedBy, 'Former member');
  assert.equal(cleaned.profiles.Maya, undefined);
  assert.ok(cleaned.profiles.Noah);
  assert.ok(cleaned.reviews['Former member']);
  assert.equal(cleaned.alerts['u:maya'], undefined);
  assert.equal(cleaned.chatReads['u:maya'], undefined);
  assert.deepEqual(cleaned.menu[0].orders, ['Former member', 'Noah']);
  assert.deepEqual(cleaned.pollVotes[0].votes, ['Former member', 'Noah']);
  assert.equal(cleaned.rsvp[0].diet, undefined);
  assert.equal(cleaned.rsvp[1].diet, 'Vegetarian');
});

test('account anonymization preserves other members and does not mutate the original group data', () => {
  const source = { events: [{ hostName: 'Noah', hostSub: 'subject-noah' }], members: { Maya: {}, Noah: {} } };
  const cleaned = anonymizeMemberData(source, 'subject-maya', 'Maya');
  assert.equal(cleaned.events[0].hostName, 'Noah');
  assert.equal(cleaned.events[0].hostSub, 'subject-noah');
  assert.equal(source.events[0].hostName, 'Noah');
  assert.equal(source.members.Maya != null, true);
});
