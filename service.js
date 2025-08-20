const Service = require("node-windows").Service;
const path = require("path");

const svc = new Service({
  name: "Streaming Voice Service (SVS)",
  description: "Windows Service",
  script: path.join(__dirname, "dist/main.js"), // đường dẫn file build
  nodeOptions: [
    "--harmony",
    "--max_old_space_size=4096"
  ]
});

svc.on('install', () => {
  console.log('Dịch vụ đã được cài');
  svc.start();
});

svc.on('uninstall', () => { console.log('Dịch vụ đã được gỡ')});
svc.on('start', () => console.log('Dịch vụ được khởi chạy'));
svc.on('stop', () => console.log('Dịch vụ đã tạm dừng'));

const actions = {
  install: () => svc.install(),
  uninstall: () => svc.uninstall(),
  start: () => svc.start(),
  stop: () => svc.stop(),
  restart: () => { svc.stop(); setTimeout(() => svc.start(), 2000); }
};

const action = process.argv[2];
if (actions[action]) {
  actions[action]();
} 
