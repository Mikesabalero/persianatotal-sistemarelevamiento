module.exports = {
  apps: [
    {
      name: 'backend',
      script: 'src/server.js',
      env: {
        NODE_ENV: 'development',
        PORT: 3001
      },
      watch: false,
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      max_restarts: 10,
      error_file: '~/.pm2/logs/backend-error.log',
      out_file: '~/.pm2/logs/backend-out.log'
    }
  ]
}
