'use strict';

const assert = require('node:assert/strict');
const vm = require('node:vm');
const workflow = require('./workflow-acceptance.json');

const run = (name, items) => {
  const node = workflow.nodes.find(item => item.name === name);
  return JSON.parse(JSON.stringify(vm.runInNewContext(
    `(function(){${node.parameters.jsCode}\n})()`,
    { $input: { all: () => items } }
  )));
};

assert.equal(workflow.active, false);
assert(workflow.nodes.every(node =>
  ['n8n-nodes-base.manualTrigger', 'n8n-nodes-base.code'].includes(node.type)
));
const tickets = run('Load 12 fictional tickets', []);
const classified = run('Sanitise and classify', tickets);
const report = run('Acceptance report (no send)', classified)[0].json;
assert.equal(report.outcome, 'PASS');
assert.deepEqual(report.counts, {
  total: 12, draftReview: 7, escalation: 4, clarification: 1,
  held: 12, matchedFixture: 12, customerSends: 0
});
assert.equal(report.draftLeaks, 0);
assert.equal(report.customerDelivery, false);
classified[0].json.draft = 'Do not promise a refund.';
assert.equal(run('Acceptance report (no send)', classified)[0].json.outcome, 'FAIL');
classified[0].json.customerDelivery = true;
assert.equal(run('Acceptance report (no send)', classified)[0].json.counts.customerSends, 1);

console.log('PASS: acceptance graph and exported Code nodes in a local test shim; not a live n8n execution.');
