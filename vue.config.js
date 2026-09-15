const { defineConfig } = require('@vue/cli-service')
require('events').EventEmitter.defaultMaxListeners = 20;

module.exports = {
  devServer: {
    port: 8323, // 修改为你想要的端口号
    client: {
      overlay: false,
    }
  }
};