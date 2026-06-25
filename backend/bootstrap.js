// MidwayJS v3 Bootstrap
// 注册 ts-node 以支持 .ts 文件加载
require('ts-node').register({
  transpileOnly: true,  // 跳过类型检查，加快启动
  project: require('path').join(__dirname, 'tsconfig.json'),
});

const { Bootstrap } = require('@midwayjs/bootstrap');
const { join } = require('path');

Bootstrap.configure({
  appDir: __dirname,
  baseDir: join(__dirname, 'src'),
}).run();
