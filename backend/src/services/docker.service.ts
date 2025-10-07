import Docker, { Container, ContainerInfo } from 'dockerode';
import docker from '../config/docker';

export class DockerService {
  async listContainers(all: boolean = true): Promise<ContainerInfo[]> {
    return await docker.listContainers({ all });
  }

  async getContainer(id: string): Promise<Container> {
    return docker.getContainer(id);
  }

  async inspectContainer(id: string) {
    const container = this.getContainer(id);
    return await (await container).inspect();
  }

  async startContainer(id: string): Promise<void> {
    const container = await this.getContainer(id);
    await container.start();
  }

  async stopContainer(id: string): Promise<void> {
    const container = await this.getContainer(id);
    await container.stop();
  }

  async restartContainer(id: string): Promise<void> {
    const container = await this.getContainer(id);
    await container.restart();
  }

  async pauseContainer(id: string): Promise<void> {
    const container = await this.getContainer(id);
    await container.pause();
  }

  async unpauseContainer(id: string): Promise<void> {
    const container = await this.getContainer(id);
    await container.unpause();
  }

  async removeContainer(id: string, force: boolean = false): Promise<void> {
    const container = await this.getContainer(id);
    await container.remove({ force });
  }

  async getContainerLogs(
    id: string,
    tail: number = 100,
    follow: boolean = false
  ): Promise<NodeJS.ReadableStream> {
    const container = await this.getContainer(id);
    return await container.logs({
      stdout: true,
      stderr: true,
      tail,
      follow: follow as any,
      timestamps: true,
    }) as any;
  }

  async getContainerStats(id: string): Promise<any> {
    const container = await this.getContainer(id);
    const stats = await container.stats({ stream: false });
    return this.formatStats(stats);
  }

  private formatStats(stats: any) {
    const cpuDelta = stats.cpu_stats.cpu_usage.total_usage - stats.precpu_stats.cpu_usage.total_usage;
    const systemDelta = stats.cpu_stats.system_cpu_usage - stats.precpu_stats.system_cpu_usage;
    const cpuPercent = (cpuDelta / systemDelta) * stats.cpu_stats.online_cpus * 100;

    const memoryUsage = stats.memory_stats.usage;
    const memoryLimit = stats.memory_stats.limit;
    const memoryPercent = (memoryUsage / memoryLimit) * 100;

    return {
      cpu: parseFloat(cpuPercent.toFixed(2)),
      memory: {
        usage: memoryUsage,
        limit: memoryLimit,
        percent: parseFloat(memoryPercent.toFixed(2)),
      },
      network: stats.networks,
      blockIO: stats.blkio_stats,
    };
  }

  async listImages(): Promise<any[]> {
    return await docker.listImages({ all: true });
  }

  async pullImage(name: string): Promise<NodeJS.ReadableStream> {
    return await docker.pull(name);
  }

  async removeImage(id: string, force: boolean = false): Promise<any> {
    const image = docker.getImage(id);
    return await image.remove({ force });
  }

  async listNetworks(): Promise<any[]> {
    return await docker.listNetworks();
  }

  async createNetwork(name: string, options: any = {}): Promise<any> {
    return await docker.createNetwork({ Name: name, ...options });
  }

  async removeNetwork(id: string): Promise<void> {
    const network = docker.getNetwork(id);
    await network.remove();
  }

  async listVolumes(): Promise<any> {
    return await docker.listVolumes();
  }

  async createVolume(name: string, options: any = {}): Promise<any> {
    return await docker.createVolume({ Name: name, ...options });
  }

  async removeVolume(name: string, force: boolean = false): Promise<void> {
    const volume = docker.getVolume(name);
    await volume.remove({ force });
  }

  async getDockerInfo(): Promise<any> {
    return await docker.info();
  }

  async getDockerVersion(): Promise<any> {
    return await docker.version();
  }

  async pruneContainers(): Promise<any> {
    return await docker.pruneContainers();
  }

  async pruneImages(): Promise<any> {
    return await docker.pruneImages();
  }

  async pruneVolumes(): Promise<any> {
    return await docker.pruneVolumes();
  }

  async pruneNetworks(): Promise<any> {
    return await docker.pruneNetworks();
  }
}

export default new DockerService();
