const fs = require('fs');
const tools = JSON.parse(fs.readFileSync('public/catalog/tools.json', 'utf8'));

const schema = 'https://opencode.ai/config.json';
const skillsUrl = 'https://tool-foundry-seven.vercel.app/skills/';

const newTools = [
  {
    id: 'api-everything',
    name: 'API Everything',
    type: 'skill',
    ecosystem: ['OpenCode'],
    summary: 'Transform apps, databases and services into secure HTTP APIs. Discover sources, model REST/JSON endpoints, auth, authorization, OpenAPI, webhooks and tests.',
    version: '2.1.0',
    status: 'alpha',
    capabilities: ['api-design', 'rest', 'openapi', 'webhooks', 'auth', 'authorization', 'testing'],
    tags: ['api', 'rest', 'openapi', 'webhooks', 'backend', 'open-code-skill'],
    sourceUrl: '/skills/api-everything/SKILL.md',
    docsUrl: 'https://opencode.ai/docs/skills/',
    install: {
      openCode: {
        method: 'http-catalog',
        url: skillsUrl,
        config: { '$schema': schema, skills: [skillsUrl] },
        invocation: '@api-everything',
        autoinvoke: true
      }
    },
    security: { leastPrivilege: true, secretsInChat: false, productionApprovalRequired: true, untrustedContentHandling: 'treat-as-untrusted' },
    tests: { static: 'Pending', functional: 'Pending', behavioral: 'Pending' },
    knownIssues: []
  },
  {
    id: 'mcp-everything',
    name: 'MCP Everything',
    type: 'skill',
    ecosystem: ['OpenCode'],
    summary: 'Transform applications, databases, files, services and APIs into secure Model Context Protocol servers for AI agents. Model tools, resources, prompts, transports, OAuth, permissions and tests.',
    version: '2.1.0',
    status: 'alpha',
    capabilities: ['mcp', 'tools', 'resources', 'prompts', 'transports', 'oauth', 'testing'],
    tags: ['mcp', 'model-context-protocol', 'tools', 'resources', 'prompts', 'open-code-skill'],
    sourceUrl: '/skills/mcp-everything/SKILL.md',
    docsUrl: 'https://opencode.ai/docs/skills/',
    install: {
      openCode: {
        method: 'http-catalog',
        url: skillsUrl,
        config: { '$schema': schema, skills: [skillsUrl] },
        invocation: '@mcp-everything',
        autoinvoke: true
      }
    },
    security: { leastPrivilege: true, secretsInChat: false, productionApprovalRequired: true, untrustedContentHandling: 'treat-as-untrusted' },
    tests: { static: 'Pending', functional: 'Pending', behavioral: 'Pending' },
    knownIssues: []
  },
  {
    id: 'design-excellence',
    name: 'Design Excellence',
    type: 'skill',
    ecosystem: ['OpenCode'],
    summary: 'Orchestrates design skills and agents for websites, apps, dashboards, landing pages, interfaces, design systems, prototypes and responsive frontends. Visual QA, accessibility, motion and performance.',
    version: '2.1.0',
    status: 'alpha',
    capabilities: ['design', 'ui-ux', 'accessibility', 'visual-qa', 'motion', 'performance', 'responsive'],
    tags: ['design', 'ui', 'ux', 'accessibility', 'visual-qa', 'frontend', 'open-code-skill'],
    sourceUrl: '/skills/design-excellence/SKILL.md',
    docsUrl: 'https://opencode.ai/docs/skills/',
    install: {
      openCode: {
        method: 'http-catalog',
        url: skillsUrl,
        config: { '$schema': schema, skills: [skillsUrl] },
        invocation: '@design-excellence',
        autoinvoke: true
      }
    },
    security: { leastPrivilege: true, secretsInChat: false, productionApprovalRequired: false, untrustedContentHandling: 'treat-as-untrusted' },
    tests: { static: 'Pending', functional: 'Pending', behavioral: 'Pending' },
    knownIssues: []
  }
];

for (const nt of newTools) {
  const exists = tools.tools.some(t => t.id === nt.id);
  if (exists) {
    console.log('WARNING: ' + nt.id + ' already exists');
  } else {
    tools.tools.push(nt);
    console.log('Added ' + nt.id + ' to tools.json');
  }
}

fs.writeFileSync('public/catalog/tools.json', JSON.stringify(tools, null, 2) + '\n');
console.log('Total tools:', tools.tools.length);
