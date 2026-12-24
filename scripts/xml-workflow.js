'use strict';

const XML_PATH = 'integration/heldensoftware/nenneke_regeln.xml';

/** A push containing only the generated XML must not cause another proposal. */
function skipComparison({eventName, beforeKnown, changedPaths}) {
  return eventName === 'push' && beforeKnown === true && changedPaths.length === 1 && changedPaths[0] === XML_PATH;
}

/** Dispatch is an explicit retry; ordinary pushes upload only a changed XML. */
function shouldUpload({eventName, beforeKnown, xmlChanged, xmlExists}) {
  if (eventName === 'workflow_dispatch') return true;
  if (eventName !== 'push') return false;
  return beforeKnown ? xmlChanged === true : xmlExists === true;
}

/** Never overwrite a reviewed PR or an existing branch. */
function chooseProposalBranch({sha, existingPr, sameProposal, branchExists, runId, attempt}) {
  if (!/^[0-9a-f]{12,64}$/i.test(sha || '')) throw new Error('Ungültige Commit-ID.');
  if (existingPr && sameProposal) return { action: 'skip', pr: String(existingPr) };
  const base = `automation/xml-sync-${sha.slice(0, 12)}`;
  if (!branchExists && !existingPr) return { action: 'create', branch: base };
  if (!/^\d+$/.test(String(runId || '')) || !/^\d+$/.test(String(attempt || ''))) throw new Error('Ungültige Laufnummer.');
  return { action: 'create', branch: `${base}-${runId}-${attempt}` };
}

function main() {
  const env = process.env;
  const payload = env.XML_WORKFLOW_INPUT ? JSON.parse(env.XML_WORKFLOW_INPUT) : {
    eventName:env.EVENT_NAME, beforeKnown:env.BEFORE_KNOWN === 'true',
    changedPaths:(env.CHANGED_PATHS || '').split('\n').filter(Boolean),
    xmlChanged:env.XML_CHANGED === 'true', xmlExists:env.XML_EXISTS === 'true',
    sha:env.CURRENT_SHA, existingPr:env.EXISTING_PR, sameProposal:env.SAME_PROPOSAL === 'true', branchExists:env.BRANCH_EXISTS === 'true',
    runId:env.GITHUB_RUN_ID, attempt:env.GITHUB_RUN_ATTEMPT
  };
  switch (process.argv[2]) {
    case 'skip': return String(skipComparison(payload));
    case 'upload': return String(shouldUpload(payload));
    case 'branch': {
      const decision = chooseProposalBranch(payload);
      return decision.action === 'skip' ? 'skip' : decision.branch;
    }
    default: throw new Error('Unbekannte Workflow-Entscheidung.');
  }
}

if (require.main === module) {
  try { process.stdout.write(main()); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}

module.exports = {XML_PATH, skipComparison, shouldUpload, chooseProposalBranch};
