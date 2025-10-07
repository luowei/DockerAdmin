import Docker from 'dockerode';
import { env } from './env';
import * as fs from 'fs';

let dockerClient: Docker;

if (env.DOCKER_HOST) {
  dockerClient = new Docker({ host: env.DOCKER_HOST });
} else if (fs.existsSync(env.DOCKER_SOCKET_PATH)) {
  dockerClient = new Docker({ socketPath: env.DOCKER_SOCKET_PATH });
} else {
  console.warn('⚠️  Docker socket not found, using default configuration');
  dockerClient = new Docker();
}

// Test connection
dockerClient.ping((err, data) => {
  if (err) {
    console.error('❌ Docker connection failed:', err.message);
  } else {
    console.log('✅ Docker connected');
  }
});

export const docker = dockerClient;
export default docker;
