const fs=require('node:fs');
const path=require('node:path');
const e=require('./engine.js');
const base=__dirname;
const engine=fs.readFileSync(path.join(base,'engine.js'),'utf8').replace(/if\(typeof module!==[\s\S]*$/,'');
const make=(id,name,type,typeVersion,parameters,position)=>({id,name,type,typeVersion,position,parameters});
const code=(id,name,jsCode,position)=>make(id,name,'n8n-nodes-base.code',2,{mode:'runOnceForAllItems',jsCode},position);
const conn=(node,index=0)=>({node,type:'main',index});
const nodes=[
 make('d8942330-7fd0-43f3-ab56-9b012021d001','Run synthetic pilot','n8n-nodes-base.manualTrigger',1,{},[0,240]),
 code('d8942330-7fd0-43f3-ab56-9b012021d002','Load 12 fictional tickets',`const tickets = ${JSON.stringify(e.CASES,null,2)};\nreturn tickets.map(json => ({json}));`,[240,240]),
 code('d8942330-7fd0-43f3-ab56-9b012021d003','Sanitise and classify',`${engine.split('const CASES = ')[0]}${engine.slice(engine.indexOf('function sanitise'),engine.indexOf('function summarise'))}\nreturn $input.all().map(item => ({json:classify(item.json)}));`,[480,240]),
 make('d8942330-7fd0-43f3-ab56-9b012021d004','Critical or security escalation?','n8n-nodes-base.if',2,{conditions:{options:{caseSensitive:true,leftValue:'',typeValidation:'strict',version:2},conditions:[{id:'gate-escalation',leftValue:'={{ $json.route }}',rightValue:'escalation',operator:{type:'string',operation:'equals'}}],combinator:'and'},options:{}},[730,240]),
 code('d8942330-7fd0-43f3-ab56-9b012021d005','Escalation queue (no send)',`return $input.all().map(item=>({json:{...item.json,queue:'URGENT_HUMAN_ESCALATION',state:'HELD',draft:null,customerDelivery:false,reviewRequired:true}}));`,[980,80]),
 make('d8942330-7fd0-43f3-ab56-9b012021d006','Evidence available?','n8n-nodes-base.if',2,{conditions:{options:{caseSensitive:true,leftValue:'',typeValidation:'strict',version:2},conditions:[{id:'gate-evidence',leftValue:'={{ $json.route }}',rightValue:'review',operator:{type:'string',operation:'equals'}}],combinator:'and'},options:{}},[980,360]),
 code('d8942330-7fd0-43f3-ab56-9b012021d007','Grounded draft + LLM prompt',`${e.modelInstructions.toString()}\nreturn $input.all().map(item=>({json:{...item.json,optionalModelRequest:modelInstructions(item.json),queue:'DRAFT_REVIEW',state:'HELD',reviewRequired:true,customerDelivery:false}}));`,[1240,260]),
 code('d8942330-7fd0-43f3-ab56-9b012021d008','Clarification queue (no send)',`return $input.all().map(item=>({json:{...item.json,queue:'CLARIFICATION_REVIEW',state:'HELD',reviewRequired:true,customerDelivery:false}}));`,[1240,480])
];
const workflow={name:'Support Automation Lab - synthetic pilot (no customer send)',nodes,connections:{'Run synthetic pilot':{main:[[conn('Load 12 fictional tickets')]]},'Load 12 fictional tickets':{main:[[conn('Sanitise and classify')]]},'Sanitise and classify':{main:[[conn('Critical or security escalation?')]]},'Critical or security escalation?':{main:[[conn('Escalation queue (no send)')],[conn('Evidence available?')]]},'Evidence available?':{main:[[conn('Grounded draft + LLM prompt')],[conn('Clarification queue (no send)')]]}},active:false,settings:{executionOrder:'v1'},pinData:{},tags:[]};
fs.writeFileSync(path.join(base,'workflow.json'),JSON.stringify(workflow,null,2)+'\n');
const optionalNodes=[
 make('d8942330-7fd0-43f3-ab56-9b012021d101','Run optional model pilot','n8n-nodes-base.manualTrigger',1,{},[0,240]),
 code('d8942330-7fd0-43f3-ab56-9b012021d102','Prepare synthetic model request',`${engine.split('const CASES = ')[0]}${engine.slice(engine.indexOf('function sanitise'),engine.indexOf('function summarise'))}\n${e.modelInstructions.toString()}\nconst MODEL_ID = 'REPLACE_WITH_AUTHORISED_CLAUDE_MODEL_ID';\nif(MODEL_ID.startsWith('REPLACE_')) throw new Error('Configure an approved model ID and n8n Header Auth credential before running. API usage may incur charges.');\nconst row=classify(${JSON.stringify(e.CASES[0])});const request=modelInstructions(row);if(!request)throw new Error('Policy gate: no external model call.');return [{json:{row,body:{model:MODEL_ID,max_tokens:450,system:request.system+' Return a single JSON object, without Markdown.',messages:[{role:'user',content:JSON.stringify(request.input)}]}}}];`,[260,240]),
 make('d8942330-7fd0-43f3-ab56-9b012021d103','Claude Messages API (configure credential)','n8n-nodes-base.httpRequest',4.4,{method:'POST',url:'https://api.anthropic.com/v1/messages',authentication:'genericCredentialType',genericAuthType:'httpHeaderAuth',sendHeaders:true,headerParameters:{parameters:[{name:'anthropic-version',value:'2023-06-01'},{name:'content-type',value:'application/json'}]},sendBody:true,specifyBody:'json',jsonBody:'={{ JSON.stringify($json.body) }}',options:{timeout:15000}},[540,240]),
 code('d8942330-7fd0-43f3-ab56-9b012021d104','Validate and hold for specialist',`${e.validateCandidate.toString()}\nconst row=$('Prepare synthetic model request').first().json.row;const response=$input.first().json;let candidate=null;try{candidate=JSON.parse((response.content||[]).filter(x=>x.type==='text').map(x=>x.text).join(''));}catch{}const result=validateCandidate(row,candidate);return [{json:{...row,draft:result.accepted?result.draft:row.draft,draftMode:result.accepted?'model_candidate':'template_fallback',validation:result,queue:'DRAFT_REVIEW',state:'HELD',reviewRequired:true,customerDelivery:false}}];`,[840,240])
];
const optional={name:'Support Automation Lab - optional Claude draft (configuration required)',nodes:optionalNodes,connections:{'Run optional model pilot':{main:[[conn('Prepare synthetic model request')]]},'Prepare synthetic model request':{main:[[conn('Claude Messages API (configure credential)')]]},'Claude Messages API (configure credential)':{main:[[conn('Validate and hold for specialist')]]}},active:false,settings:{executionOrder:'v1'},pinData:{},tags:[]};
fs.writeFileSync(path.join(base,'workflow-claude-optional.json'),JSON.stringify(optional,null,2)+'\n');
const ui=fs.readFileSync(path.join(base,'ui-template.html'),'utf8');
fs.writeFileSync(path.join(base,'index.html'),ui.replace('/* ENGINE */',engine).replace('/* WORKFLOW_JSON */',JSON.stringify(workflow).replace(/</g,'\\u003c')).replace('/* OPTIONAL_JSON */',JSON.stringify(optional).replace(/</g,'\\u003c')));

// Generate the independently inspectable no-credential acceptance workflow.
require('./acceptance-build.js');
