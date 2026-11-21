/**
 * Uptime Kuma Monitor Creator
 * Creates monitors in Uptime Kuma via socket.io API
 * No external dependencies - uses built-in process.argv parsing
 */

const path = require('path');
const { io } = require(path.join(process.env.SERVICE_HUB_PATH || 'C:/Users/MARY/service-hub', 'uptime-kuma/node_modules/socket.io-client'));

// Parse command line arguments manually (no external deps)
const args = {};
const rawArgs = process.argv.slice(2);
for (let i = 0; i < rawArgs.length; i++) {
  const arg = rawArgs[i];
  if (arg.startsWith('--')) {
    const key = arg.slice(2);
    const next = rawArgs[i + 1];
    if (next && !next.startsWith('--')) {
      args[key] = next;
      i++;
    } else {
      args[key] = true;
    }
  }
}

const kumaUrl = args['kuma-url'] || args.kumaUrl || 'http://localhost:3001';
const username = args.username || 'admin';
const password = args.password;
const targetUrl = args.url;
const monitorName = args.name || (targetUrl ? new URL(targetUrl).hostname : 'test-monitor');
const interval = parseInt(args.interval || '60', 10);
const dryRun = args['dry-run'] || args.dryRun || false;

if (!password) {
  console.error('Erro: senha requerida. Use --password <senha>');
  process.exit(1);
}

if (!targetUrl) {
  console.error('Erro: URL requerida. Use --url <url>');
  process.exit(1);
}

const defaultMonitor = {
    name: monitorName,
    url: targetUrl,
    type: 'http',
    method: 'GET',
    interval: interval,
    retryInterval: 60,
    maxretries: 0,
    accepted_statuscodes: ['200-299'],
    conditions: '[]',
    saveResponse: false,
    saveErrorResponse: true,
    notificationIDList: {},
    ignoreTls: false,
    upsideDown: false,
    active: true,
    headers: JSON.stringify({}),
    maxredirects: 10,
    accepted_statuscodes_json: JSON.stringify(['200-299']),
    humanReadableInterval: null,
    globalpingdnsresolvetypeoptions: null,
    responsecheck: null
};

console.log(`[${new Date().toISOString()}] Conectando ao Uptime Kuma em ${kumaUrl}`);

const socket = io(kumaUrl, {
    transports: ['polling', 'websocket'],
    reconnection: true,
    reconnectionAttempts: 3,
    timeout: 15000
});

let isConnected = false;
let isLoggedIn = false;

socket.on('connect', () => {
    console.log(`[${new Date().toISOString()}] Conectado ao socket`);
    isConnected = true;
    
    socket.emit('login', {
        username: username,
        password: password,
        token: ''
    }, (response) => {
        if (response && response.ok) {
            console.log(`[${new Date().toISOString()}] Login OK`);
            isLoggedIn = true;
            
            if (dryRun) {
                console.log('[DRY RUN] Teste de conexao passou. Criaria monitor:');
                console.log(JSON.stringify(defaultMonitor, null, 2));
                socket.close();
                process.exit(0);
            }
            
            createMonitor();
        } else {
            console.error(`[${new Date().toISOString()}] Login falhou: ${response?.msg || 'Erro desconhecido'}`);
            socket.close();
            process.exit(1);
        }
    });
});

socket.on('connect_error', (error) => {
    console.error(`[${new Date().toISOString()}] Erro de conexao: ${error.message}`);
    process.exit(2);
});

socket.on('disconnect', () => {
    console.log(`[${new Date().toISOString()}] Desconectado`);
});

socket.on('error', (error) => {
    console.error(`[${new Date().toISOString()}] Erro socket: ${error.message}`);
});

function createMonitor() {
    console.log(`[${new Date().toISOString()}] Criando monitor para ${targetUrl}`);
    
    socket.emit('add', defaultMonitor, (response) => {
        if (response && response.ok) {
            console.log(`[${new Date().toISOString()}] Monitor criado com sucesso`);
            console.log(`  Monitor ID: ${response.monitorID}`);
            console.log(`  Mensagem: ${response.msg}`);
            console.log(`\nVer monitor em: ${kumaUrl}/dashboard`);
            socket.close();
            process.exit(0);
        } else {
            console.error(`[${new Date().toISOString()}] Falha ao criar monitor: ${response?.msg || 'Erro desconhecido'}`);
            socket.close();
            process.exit(1);
        }
    });
}

// Timeout 30s
setTimeout(() => {
    if (!isConnected) {
        console.error(`[${new Date().toISOString()}] Timeout de conexao`);
        process.exit(3);
    }
    if (isConnected && !isLoggedIn) {
        console.error(`[${new Date().toISOString()}] Timeout de login`);
        process.exit(4);
    }
}, 30000);

process.on('SIGINT', () => {
    console.log('\nInterrompido pelo usuario');
    socket.close();
    process.exit(130);
});
