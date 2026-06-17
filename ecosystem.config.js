module.exports = {
  apps: [
    {
      name: 'study-group-finder',
      script: './backend/server.js',
      cwd: './',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 80,
        SERVER_ID: '1',
        DATABASE_URL: 'postgresql://<db_user>:<db_password>@<rds_endpoint>:5432/<db_name>'
      },
      env_server2: {
        NODE_ENV: 'production',
        PORT: 80,
        SERVER_ID: '2',
        DATABASE_URL: 'postgresql://<db_user>:<db_password>@<rds_endpoint>:5432/<db_name>'
      }
    }
  ]
};
