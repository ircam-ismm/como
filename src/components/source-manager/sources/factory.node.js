import {
  EventEmitter,
} from 'node:events';
import {
  WebSocketServer,
} from 'ws';
import {
  Server as OscServer,
  Client as OscClient,
} from 'node-osc';

import OscSource from './OscSource.js';
import WebSocketSource from './WebSocketSource.js';
import AggregatedSource from './AggregatedSource.js';
import OscBridgeSource from './OscBridgeSource.js';
import StreamPlayerSource from './StreamPlayerSource.js';
import Lsm9ds1Source from './Lsm9ds1Source.js';

export default class SourceFactory {
  #oscServers = new Map(); // <port, { Server, config }>
  #oscClients = new Map(); // <ip:port, { Server, config }>
  #wsServers = new Map(); // <port, { Server, config }>

  constructor(como) {
    this.como = como;
  }

  async createSource(config) {
    const { type } = config;

    if (type === undefined) {
      throw new Error('Cannot execute "createSource" on SourceFactory: no source type given');
    }

    switch (type.toLowerCase()) {
      case 'websocket':
      case 'comote': {
        // @todo - check config
        return await this.#createWebsocketSource(config);
      }
      case 'osc':
      case 'riot': {
        // @todo - check config
        return await this.#createOscSource(config);
      }
      case 'aggregated': {
        // @todo - check config
        return await this.#createAggregatedSource(config);
      }
      case 'osc-bridge': {
        // @todo - check config
        return await this.#createOscBridge(config);
      }
      case 'stream-player': {
        return await this.#createStreamPlayerSource(config);
      }
      case 'lsm9ds1': {
        return await this.#createLsm9ds1Source(config);
      }
      default: {
        throw new Error(`Cannot execute "createSource" on SourceFactory: source of type "${type}" is not a valid source type for Node.js runtime`);
      }
    }
  }

  async stop() {
    for (let { server: wsServer } of this.#wsServers.values()) {
      await wsServer.close();
    }

    for (let oscClient of this.#oscClients.values()) {
      await oscClient.close();
    }

    for (let oscServer of this.#oscServers.values()) {
      await oscServer.close();
    }

    this.#wsServers.clear();
    this.#oscClients.clear();
    this.#oscServers.clear();
  }

  async #createWebsocketSource(config) {
    const { port } = config;

    if (!this.#wsServers.has(port)) {
      if (config.verbose) {
        console.log(`> como: Launching WebSocket server on port: ${port}`);
      }

      const { promise, resolve, reject } = Promise.withResolvers();
      const server = new WebSocketServer({ port });
      // use a proxy to parse message only once
      const serverProxy = new EventEmitter();

      server.on('connection', (ws) => {
        ws.on('message', msg => {
          msg = JSON.parse(msg);
          serverProxy.emit('message', msg);
        });
      });

      server.on('error', reject);
      server.on('listening', resolve);

      try {
        await promise;
      } catch (err) {
        console.log(err);
        return;
      }

      this.#wsServers.set(port, { server, serverProxy });
    }

    const { serverProxy } = this.#wsServers.get(port);
    const source = new WebSocketSource(this.como, serverProxy, config);
    await source.init();

    return source;
  }

  async #createOscSource(config) {
    const { port } = config;

    if (!this.#oscServers.has(port)) {
      if (config.verbose) {
        console.log(`> como: Launching OSC server on port: ${port}`);
      }

      const { promise, resolve } = Promise.withResolvers();
      const oscServer = new OscServer(port, '0.0.0.0');

      oscServer.on('listening', () => {
        if (config.verbose) {
          console.log(`> como: OSC server listening`);
        }
        resolve();
      });
      await promise;

      this.#oscServers.set(port, oscServer);
    }

    const server = this.#oscServers.get(port);
    const source = new OscSource(this.como, server, config);
    await source.init();

    return source;
  }

  async #createAggregatedSource(config) {
    if (!Array.isArray(config.sources)) {
      throw new Error('Cannot create aggregated source: sources must be an array of source id');
    }

    // @todo - check that source ids exists

    const source = new AggregatedSource(this.como, config);
    await source.init();

    return source;
  }

  async #createOscBridge(config) {
    const { destIp, destPort } = config;

    const key = `${destIp}:${destPort}`;

    if (!this.#oscClients.has(key)) {
      const client = new OscClient(destIp, destPort);
      this.#oscClients.set(key, client);
    }

    const oscClient = this.#oscClients.get(key);

    const source = new OscBridgeSource(this.como, oscClient, config);
    await source.init();

    return source;
  }

  // common node / browser
  async #createStreamPlayerSource(config) {
    const source = new StreamPlayerSource(this.como, config);
    await source.init();

    return source;
  }

  async #createLsm9ds1Source(config) {
    const source = new Lsm9ds1Source(this.como, config);
    await source.init();

    return source;
  }
}

