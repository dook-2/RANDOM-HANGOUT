import test from 'node:test';
import assert from 'node:assert/strict';
import { extra } from '../api/_extra.js';

const event = () => ({ rsvp: [], polls: [], posts: [], games: [], tasks: [] });

test('poll creation supports poll types, unique options, settings and deadlines', () => {
  const e = event();
  extra({events:[e]}, e, {type:'poll',question:'Choose a date',pollType:'date',options:'Friday, Saturday, Friday',deadline:'2027-01-02T18:00',allowChange:'false',anonymous:'true',resultsVisibility:'after_close'}, 'Host', true);
  const p=e.polls[0];
  assert.equal(p.type,'date');
  assert.deepEqual(p.opts.map(x=>x.label),['Friday','Saturday']);
  assert.equal(p.allowChange,false);
  assert.equal(p.anonymous,true);
  assert.equal(p.resultsVisibility,'after_close');
  assert.equal(p.closed,false);
});

test('yes/no polls generate fixed options and non-hosts cannot create polls', () => {
  const e=event();
  extra({events:[e]},e,{type:'poll',question:'Are you coming?',pollType:'yesno'},'Host',true);
  assert.deepEqual(e.polls[0].opts.map(x=>x.label),['Yes','No']);
  assert.throws(()=>extra({events:[e]},e,{type:'poll',question:'No'},'Member',false),/Only hosts/);
});

test('single choice voting replaces a vote and respects vote locking', () => {
  const e=event();
  extra({events:[e]},e,{type:'poll',question:'Pick',options:'A,B'},'Host',true);
  const p=e.polls[0];
  extra({events:[e]},e,{type:'vote',ref:p.id,opt:'0'},'Mina',false);
  extra({events:[e]},e,{type:'vote',ref:p.id,opt:'1'},'Mina',false);
  assert.deepEqual(p.opts.map(x=>x.votes),[[],['Mina']]);
  p.allowChange=false;
  assert.throws(()=>extra({events:[e]},e,{type:'vote',ref:p.id,opt:'0'},'Mina',false),/does not allow vote changes/);
});

test('multiple choice voting stores multiple selections and rejects empty votes', () => {
  const e=event();
  extra({events:[e]},e,{type:'poll',question:'Choose',pollType:'multiple',options:'A,B,C'},'Host',true);
  const p=e.polls[0];
  extra({events:[e]},e,{type:'poll_vote',ref:p.id,opts:['0','2']},'Mina',false);
  assert.deepEqual(p.opts.map(x=>x.votes),[['Mina'],[],['Mina']]);
  assert.throws(()=>extra({events:[e]},e,{type:'poll_vote',ref:p.id,opts:[]},'Noah',false),/Select at least one/);
});

test('closed polls reject votes; hosts can reopen and finalize a decision', () => {
  const e=event();
  extra({events:[e]},e,{type:'poll',question:'Pick',options:'A,B'},'Host',true);
  const p=e.polls[0];
  extra({events:[e]},e,{type:'poll_close',ref:p.id},'Host',true);
  assert.throws(()=>extra({events:[e]},e,{type:'vote',ref:p.id,opt:'0'},'Mina',false),/closed/);
  extra({events:[e]},e,{type:'poll_reopen',ref:p.id},'Host',true);
  extra({events:[e]},e,{type:'poll_finalize',ref:p.id,opt:'1'},'Host',true);
  assert.equal(p.closed,true);
  assert.equal(p.finalizedOption,1);
});

test('only hosts can close, reopen, finalize or delete polls', () => {
  const e=event();
  extra({events:[e]},e,{type:'poll',question:'Pick',options:'A,B'},'Host',true);
  const p=e.polls[0];
  for (const type of ['poll_close','poll_reopen','poll_finalize','poll_delete']) {
    assert.throws(()=>extra({events:[e]},e,{type,ref:p.id,opt:'0'},'Member',false),/Only hosts/);
  }
});

test('expired poll deadlines prevent further votes', () => {
  const e=event();
  extra({events:[e]},e,{type:'poll',question:'Pick',options:'A,B',deadline:'2020-01-01T00:00'},'Host',true);
  assert.throws(()=>extra({events:[e]},e,{type:'vote',ref:e.polls[0].id,opt:'0'},'Mina',false),/deadline has passed/);
});

import { pollView } from '../api/_extra.js';

test('hidden results expose only the current member vote until host closes the poll', () => {
  const e=event();
  extra({events:[e]},e,{type:'poll',question:'Pick',options:'A,B',resultsVisibility:'after_close'},'Host',true);
  const p=e.polls[0];
  extra({events:[e]},e,{type:'vote',ref:p.id,opt:'0'},'Mina',false);
  const member=pollView(p,'Noah',false);
  assert.equal(member.resultsVisible,false);
  assert.equal(member.opts[0].count,null);
  assert.deepEqual(member.opts[0].votes,[]);
  assert.deepEqual(pollView(p,'Mina',false).myVotes,[0]);
  assert.equal(pollView(p,'Host',true).resultsVisible,true);
});

test('anonymous poll results expose counts but never voter identities', () => {
  const e=event();
  extra({events:[e]},e,{type:'poll',question:'Pick',options:'A,B',anonymous:'true'},'Host',true);
  const p=e.polls[0];
  extra({events:[e]},e,{type:'vote',ref:p.id,opt:'1'},'Mina',false);
  const view=pollView(p,'Noah',false);
  assert.equal(view.opts[1].count,1);
  assert.deepEqual(view.opts[1].votes,[]);
});


test('finalising a date poll does not change the event date unless the host opts in', () => {
  const e = { ...event(), when: '' };
  extra({ events: [e] }, e, { type: 'poll', question: 'When should we meet?', pollType: 'date', options: '2027-01-02T18:00,2027-01-03T16:30' }, 'Host', true);
  const p = e.polls[0];
  extra({ events: [e] }, e, { type: 'poll_finalize', ref: p.id, opt: '1' }, 'Host', true);
  assert.equal(e.when, '');
  assert.equal(p.finalizedOption, 1);
  assert.equal(p.closed, true);
});

test('date poll finalisation rejects non-date options and leaves the event date unchanged', () => {
  const e = { ...event(), when: '2027-01-01T12:00' };
  extra({ events: [e] }, e, { type: 'poll', question: 'Pick a day', pollType: 'date', options: 'Friday,Saturday' }, 'Host', true);
  const p = e.polls[0];
  assert.throws(() => extra({ events: [e] }, e, { type: 'poll_finalize', ref: p.id, opt: '0' }, 'Host', true), /valid date or date and time/);
  assert.equal(e.when, '2027-01-01T12:00');
  assert.equal(p.finalizedOption, null);
});

test('finalising a non-date poll does not alter the event date', () => {
  const e = { ...event(), when: '2027-01-01T12:00' };
  extra({ events: [e] }, e, { type: 'poll', question: 'Pick an activity', pollType: 'single', options: 'Beach,Park' }, 'Host', true);
  extra({ events: [e] }, e, { type: 'poll_finalize', ref: e.polls[0].id, opt: '1' }, 'Host', true);
  assert.equal(e.when, '2027-01-01T12:00');
});

test('date poll updates event date only when creator explicitly selects the opt-in', () => {
  const e = { ...event(), when: '2027-01-01T12:00' };
  extra({ events: [e] }, e, { type: 'poll', question: 'When should we meet?', pollType: 'date', options: '2027-01-02T18:00,2027-01-03T16:30' }, 'Host', true);
  const p = e.polls[0];
  extra({ events: [e] }, e, { type: 'poll_finalize', ref: p.id, opt: '1', setEventDate: 'true' }, 'Host', true);
  assert.equal(e.when, '2027-01-03T16:30');
  assert.equal(p.finalizedOption, 1);
});
