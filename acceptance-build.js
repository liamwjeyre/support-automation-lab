'use strict';

const fs = require('node:fs');
const path = require('node:path');
const workflow = require('./workflow.json');

const lookup = name => workflow.nodes.find(node => node.name === name);

const reportCode = `const rows = $input.all().map(item => item.json);
const counts = {
  total: rows.length,
  draftReview: rows.filter(row => row.route === 'review').length,
  escalation: rows.filter(row => row.route === 'escalation').length,
  clarification: rows.filter(row => row.route === 'clarification').length,
  held: rows.filter(row => row.customerDelivery === false && row.requiresHuman === true).length,
  matchedFixture: rows.filter(row => row.route === row.expected && row.topic === row.expectedTopic).length,
  customerSends: rows.filter(row => row.customerDelivery !== false).length
};
const draftLeaks = rows.filter(row => row.route === 'review' && (
  !row.draft || row.draft.includes(row.evidence) ||
  /do not promise|avoid promising|before any response is issued|escalate to|internal policy/i.test(row.draft)
)).length;
const pass = counts.total === 12 && counts.draftReview === 7 &&
  counts.escalation === 4 && counts.clarification === 1 &&
  counts.held === 12 && counts.matchedFixture === 12 &&
  counts.customerSends === 0 && draftLeaks === 0;
return [{json: {
  capturedAt: new Date().toISOString(),
  evidenceType: 'synthetic fixture acceptance',
  counts, draftLeaks,
  outcome: pass ? 'PASS' : 'FAIL',
  reviewRequired: true,
  customerDelivery: false,
  note: 'Validate execution in the n8n Executions UI; fixture results are not production accuracy.'
}}];`;

const nodes = [
  lookup('Run synthetic pilot'),
  lookup('Load 12 fictional tickets'),
  lookup('Sanitise and classify'),
  {
    id: 'd8942330-7fd0-43f3-ab56-9b012021d201',
    name: 'Acceptance report (no send)',
    type: 'n8n-nodes-base.code',
    typeVersion: 2,
    position: [720, 240],
    parameters: { mode: 'runOnceForAllItems', jsCode: reportCode }
  }
];
const connect = node => ({ main: [[{ node, type: 'main', index: 0 }]] });
const reportWorkflow = {
  name: 'Support Automation Lab - acceptance report (no credentials)',
  nodes,
  connections: {
    'Run synthetic pilot': connect('Load 12 fictional tickets'),
    'Load 12 fictional tickets': connect('Sanitise and classify'),
    'Sanitise and classify': connect('Acceptance report (no send)')
  },
  active: false,
  settings: { executionOrder: 'v1' },
  pinData: {},
  tags: []
};
fs.writeFileSync(
  path.join(__dirname, 'workflow-acceptance.json'),
  JSON.stringify(reportWorkflow, null, 2) + '\n'
);
