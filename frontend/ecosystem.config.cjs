module.exports = {
  apps: [
    {
      name: 'frontend',
      script: 'npx',
      args: 'vite --host 0.0.0.0 --port 5173',
      env: {
        NODE_ENV: 'development',
        PORT: 5173
      },
      watch: false,
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      max_restarts: 10,
      error_file: '~/.pm2/logs/frontend-error.log',
      out_file: '~/.pm2/logs/frontend-out.log'
    }
  ]
}
