import { createClient, createCluster } from 'redis';

export type SingleNodeClient = ReturnType<typeof createClient>;
export type ClusterClient = ReturnType<typeof createCluster>;
export type Client = SingleNodeClient | ClusterClient;

function isClusterClient(client: Client): client is ClusterClient {
  return !!(client as ClusterClient).replicas;
}

export function isClientReady(client: Client): boolean {
  if (isClusterClient(client)) {
    // cluster client does not have isReady property
    return client.isOpen;
  } else {
    return client.isReady;
  }
}

export function scan(
  client: Client,
  match: number,
  count?: { COUNT: number; MATCH: string },
): ReturnType<SingleNodeClient['scan']> {
  if (isClusterClient(client)) {
    return async function () {
      for (const master of client.masters) {
        const nodeClient = await client.nodeClient(master);
        nodeClient.scan(match, count);
      }
    };
  } else {
    return client.scan(match, count);
  }
}

export async function configGet(
  client: Client,
  key: string,
): Promise<ReturnType<SingleNodeClient['configGet']>[]> {
  if (isClusterClient(client)) {
    const configs = [];
    for (const master of client.masters) {
      const nodeClient = await client.nodeClient(master);
      configs.push(nodeClient.configGet(key));
    }
    return configs;
  } else {
    return [await client.configGet(key)];
  }
}
