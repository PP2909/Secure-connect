// Event-driven features built on Node's EventEmitter
const bus = require('./bus');

let messageCount = 0;

bus.on('user:signup', (u) => console.log(`[event] New user registered: ${u.username} <${u.email}>`));
bus.on('user:login', (u) => console.log(`[event] User logged in: ${u.username}`));
bus.on('note:created', (n) => console.log(`[event] Note created: "${n.title}" by ${n.owner}`));
bus.on('note:deleted', (n) => console.log(`[event] Note deleted: ${n._id}`));
bus.on('chat:message', () => {
  messageCount++;
  if (messageCount % 10 === 0) console.log(`[event] ${messageCount} chat messages handled`);
});
