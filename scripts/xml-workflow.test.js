'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const path = require('node:path');
const {XML_PATH, skipComparison, shouldUpload, chooseProposalBranch} = require('./xml-workflow');

test('XML-only push wird übersprungen; andere Änderungen und manuelle Läufe nicht', () => {
  assert.equal(skipComparison({eventName:'push', beforeKnown:true, changedPaths:[XML_PATH]}), true);
  for (const changedPaths of [[], ['vault/rules/test.md'], [XML_PATH, 'vault/rules/test.md']])
    assert.equal(skipComparison({eventName:'push', beforeKnown:true, changedPaths}), false);
  assert.equal(skipComparison({eventName:'workflow_dispatch', beforeKnown:true, changedPaths:[XML_PATH]}), false);
  assert.equal(skipComparison({eventName:'push', beforeKnown:false, changedPaths:[XML_PATH]}), false);
});

test('Upload nur für geänderte XML oder ausdrücklich manuelle Wiederholung', () => {
  assert.equal(shouldUpload({eventName:'push', beforeKnown:true, xmlChanged:false, xmlExists:true}), false);
  assert.equal(shouldUpload({eventName:'push', beforeKnown:true, xmlChanged:true, xmlExists:true}), true);
  assert.equal(shouldUpload({eventName:'push', beforeKnown:false, xmlExists:true}), true);
  assert.equal(shouldUpload({eventName:'push', beforeKnown:false, xmlExists:false}), false);
  assert.equal(shouldUpload({eventName:'workflow_dispatch'}), true);
  assert.equal(shouldUpload({eventName:'pull_request', xmlChanged:true}), false);
});

test('PR-Wiederholung überschreibt weder vorhandenen PR noch fremden Branch', () => {
  const base = {sha:'123456789abc9999', runId:'42', attempt:'2'};
  assert.deepEqual(chooseProposalBranch({...base, existingPr:'12', sameProposal:true}), {action:'skip', pr:'12'});
  assert.deepEqual(chooseProposalBranch({...base, existingPr:'12', sameProposal:false}), {action:'create', branch:'automation/xml-sync-123456789abc-42-2'});
  assert.deepEqual(chooseProposalBranch({...base, branchExists:false}), {action:'create', branch:'automation/xml-sync-123456789abc'});
  assert.deepEqual(chooseProposalBranch({...base, branchExists:true}), {action:'create', branch:'automation/xml-sync-123456789abc-42-2'});
  assert.throws(() => chooseProposalBranch({...base, sha:'main; rm -rf /'}), /Commit-ID/);
  assert.throws(() => chooseProposalBranch({...base, branchExists:true, runId:'1/../../x'}), /Laufnummer/);
});

test('CLI liest die vom Workflow übergebene Entscheidung ohne Seiteneffekte', () => {
  const filename = path.join(__dirname, 'xml-workflow.js');
  const payload = {eventName:'push', beforeKnown:true, changedPaths:[XML_PATH]};
  const out = execFileSync(process.execPath, [filename, 'skip'], {encoding:'utf8', env:{...process.env, XML_WORKFLOW_INPUT:JSON.stringify(payload)}});
  assert.equal(out, 'true');
});

test('CLI verarbeitet reale Workflow-Umgebungsvariablen für Wiederholung und Upload', () => {
  const filename = path.join(__dirname, 'xml-workflow.js');
  const env = {...process.env, XML_WORKFLOW_INPUT:'', EVENT_NAME:'push', BEFORE_KNOWN:'true',
    XML_CHANGED:'false', XML_EXISTS:'true', CURRENT_SHA:'123456789abc9999', EXISTING_PR:'24',
    BRANCH_EXISTS:'true', SAME_PROPOSAL:'true', GITHUB_RUN_ID:'55', GITHUB_RUN_ATTEMPT:'1'};
  assert.equal(execFileSync(process.execPath, [filename, 'upload'], {encoding:'utf8', env}), 'false');
  assert.equal(execFileSync(process.execPath, [filename, 'branch'], {encoding:'utf8', env}), 'skip');
  env.EXISTING_PR = '';
  assert.equal(execFileSync(process.execPath, [filename, 'branch'], {encoding:'utf8', env}), 'automation/xml-sync-123456789abc-55-1');
});
