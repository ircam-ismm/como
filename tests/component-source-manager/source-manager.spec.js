import { assert } from 'chai';
import fs from 'node:fs';

import { delay } from '@ircam/sc-utils';

import { Server } from '@soundworks/core/server.js';
import { Client } from '@soundworks/core/client.js';

import ComoClient from '../../src/core/ComoClient.js';
import ComoServer from '../../src/core/ComoServer.js';

import config from '../config.js';

describe('# SourceManager', () => {
  let client, server;

  const configs = {
    websocket: {
      type: 'websocket',
      id: 'websocket-test',
      port: 9881,
      verbose: false,
    },
    osc: {
      type: 'osc',
      id: 'osc-test',
      port: 9881,
      verbose: false,
    },
    streamPlayer: {
      type: 'stream-player',
      id: 'stream-player-test',
      stream: fs.readFileSync('tests/stream-test.txt').toString(),
      verbose: false,
    },
    aggregated: {
      type: 'aggregated',
      id: 'aggregated-test',
      sources: ['websocket-test', 'osc-test'],
      verbose: false,
    },
    oscBridge: {
      type: 'osc-bridge',
      id: 'osc-bridge-test',
      source: 'osc-test',
      verbose: false,
    },
  };

  beforeEach(async function() {
    this.timeout(5 * 1000);

    const _server = new Server(config);
    server = new ComoServer(_server);
    await server.start();

    const _client = new Client({ role: 'test', ...config });
    client = new ComoClient(_client);
    await client.start();
  });

  afterEach(async () => {
    await client.stop();
    await server.stop();
  });

  describe(`## createSource`, () => {

    describe(`### websocket`, () => {
      const config = configs.websocket;

      it(`should create a source locally`, async () => {
        const sourceId = await client.sourceManager.createSource(config);
        assert.equal(sourceId, config.id);

        {
          const source = await server.sourceManager.getSource(config.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), config.id);
          assert.equal(source.get('type'), config.type);
          assert.equal(source.get('nodeId'), client.nodeId);
        }

        {
          const source = await client.sourceManager.getSource(config.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), config.id);
          assert.equal(source.get('type'), config.type);
          assert.equal(source.get('nodeId'), client.nodeId);
        }
      });

      it(`should create a source through rfc`, async () => {
        const sourceId = await client.sourceManager.createSource(config, server.nodeId);
        assert.equal(sourceId, config.id);

        {
          const source = await server.sourceManager.getSource(config.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), config.id);
          assert.equal(source.get('type'), config.type);
          assert.equal(source.get('nodeId'), server.nodeId);
        }

        {
          const source = await client.sourceManager.getSource(config.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), config.id);
          assert.equal(source.get('type'), config.type);
          assert.equal(source.get('nodeId'), server.nodeId);
        }
      });

      it.skip('should throw on invalid config', () => {

      });
    });

    describe(`### osc`, () => {
      const config = configs.osc;

      it(`should create a source locally`, async () => {
        const sourceId = await client.sourceManager.createSource(config);
        assert.equal(sourceId, config.id);

        {
          const source = await server.sourceManager.getSource(config.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), config.id);
          assert.equal(source.get('type'), config.type);
          assert.equal(source.get('nodeId'), client.nodeId);
        }

        {
          const source = await client.sourceManager.getSource(config.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), config.id);
          assert.equal(source.get('type'), config.type);
          assert.equal(source.get('nodeId'), client.nodeId);
        }
      });

      it(`should create a source through rfc`, async () => {
        const sourceId = await client.sourceManager.createSource(config, server.nodeId);
        assert.equal(sourceId, config.id);

        {
          const source = await server.sourceManager.getSource(config.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), config.id);
          assert.equal(source.get('type'), config.type);
          assert.equal(source.get('nodeId'), server.nodeId);
        }

        {
          const source = await client.sourceManager.getSource(config.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), config.id);
          assert.equal(source.get('type'), config.type);
          assert.equal(source.get('nodeId'), server.nodeId);
        }
      });

      it.skip('should throw on invalid config', () => {

      });
    });

    describe(`### stream-player`, () => {
      const config = configs.streamPlayer;

      it(`should create a source locally`, async () => {
        const sourceId = await client.sourceManager.createSource(config);
        assert.equal(sourceId, config.id);

        {
          const source = await server.sourceManager.getSource(config.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), config.id);
          assert.equal(source.get('type'), config.type);
          assert.equal(source.get('nodeId'), client.nodeId);
        }

        {
          const source = await client.sourceManager.getSource(config.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), config.id);
          assert.equal(source.get('type'), config.type);
          assert.equal(source.get('nodeId'), client.nodeId);
        }
      });

      it(`should create a source through rfc`, async () => {
        const sourceId = await client.sourceManager.createSource(config, server.nodeId);
        assert.equal(sourceId, config.id);

        {
          const source = await server.sourceManager.getSource(config.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), config.id);
          assert.equal(source.get('type'), config.type);
          assert.equal(source.get('nodeId'), server.nodeId);
        }

        {
          const source = await client.sourceManager.getSource(config.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), config.id);
          assert.equal(source.get('type'), config.type);
          assert.equal(source.get('nodeId'), server.nodeId);
        }
      });

      it.skip('should throw on invalid config', () => {

      });
    });

    describe('### aggregated', () => {
      it(`should create a source locally (server)`, async () => {
        await client.sourceManager.createSource(configs.osc);
        await client.sourceManager.createSource(configs.websocket);

        const sourceId = await server.sourceManager.createSource(configs.aggregated);
        assert.equal(sourceId, configs.aggregated.id);

        {
          const source = await server.sourceManager.getSource(configs.aggregated.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), configs.aggregated.id);
          assert.equal(source.get('nodeId'), server.nodeId);
        }

        // make sure the collection update has been propagated
        await delay(10);

        {
          const source = await client.sourceManager.getSource(configs.aggregated.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), configs.aggregated.id);
          assert.equal(source.get('nodeId'), server.nodeId);
        }
      });

      // @todo - make sure everything is synchronous here
      it(`should create a source locally (client)`, async () => {
        await client.sourceManager.createSource(configs.osc);
        await client.sourceManager.createSource(configs.websocket);

        const sourceId = await client.sourceManager.createSource(configs.aggregated);
        assert.equal(sourceId, configs.aggregated.id);

        {
          const source = await server.sourceManager.getSource(configs.aggregated.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), configs.aggregated.id);
          assert.equal(source.get('nodeId'), client.nodeId);
        }

        // make sure the collection update has been propagated
        await delay(10);

        {
          const source = await client.sourceManager.getSource(configs.aggregated.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), configs.aggregated.id);
          assert.equal(source.get('nodeId'), client.nodeId);
        }
      });

      it(`should create a source through rfc`, async () => {
        await client.sourceManager.createSource(configs.osc);
        await client.sourceManager.createSource(configs.websocket);

        const sourceId = await client.sourceManager.createSource(configs.aggregated, server.nodeId);
        assert.equal(sourceId, configs.aggregated.id);

        {
          const source = await server.sourceManager.getSource(configs.aggregated.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), configs.aggregated.id);
          assert.equal(source.get('nodeId'), server.nodeId);
        }

        {
          const source = await client.sourceManager.getSource(configs.aggregated.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), configs.aggregated.id);
          assert.equal(source.get('nodeId'), server.nodeId);
        }
      });

      it.skip('should be synchronous if all sources (input and aggregated) are created on the same node', () => {

      });

      it.skip('should throw if target node is not server', () => {

      });

      it.skip('should throw if input source does not exists', () => {

      });

      it.skip('should throw on invalid config', () => {

      });
    });

    describe('### osc-bridge', () => {
      it(`should create a source locally`, async () => {
        await client.sourceManager.createSource(configs.osc);
        const sourceId = await client.sourceManager.createSource(configs.oscBridge);
        assert.equal(sourceId, configs.oscBridge.id);

        {
          const source = await server.sourceManager.getSource(configs.oscBridge.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), configs.oscBridge.id);
          assert.equal(source.get('nodeId'), client.nodeId);
        }

        {
          const source = await client.sourceManager.getSource(configs.oscBridge.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), configs.oscBridge.id);
          assert.equal(source.get('nodeId'), client.nodeId);
        }
      });

      it(`should create a through rfc`, async () => {
        await client.sourceManager.createSource(configs.osc);
        const sourceId = await client.sourceManager.createSource(configs.oscBridge, server.nodeId);
        assert.equal(sourceId, configs.oscBridge.id);

        {
          const source = await server.sourceManager.getSource(configs.oscBridge.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), configs.oscBridge.id);
          assert.equal(source.get('nodeId'), server.nodeId);
        }

        {
          const source = await client.sourceManager.getSource(configs.oscBridge.id);
          assert.isNotNull(source);
          assert.equal(source.get('id'), configs.oscBridge.id);
          assert.equal(source.get('nodeId'), server.nodeId);
        }
      });

      it.skip('should throw if input source does not exists', () => {

      });
    });

    it(`should throw if two sources are created with the same id (1)`, async () => {
      await server.sourceManager.createSource(configs.osc);
      let errored = false;

      try {
        await server.sourceManager.createSource(configs.osc);
      } catch (err) {
        console.log(err.message);
        errored = true;
      }

      assert.isTrue(errored);
    });

    it(`should throw if two sources are created with the same id (2)`, async () => {
      await client.sourceManager.createSource(configs.osc);
      let errored = false;

      try {
        await client.sourceManager.createSource(configs.osc);
      } catch (err) {
        console.log(err.message);
        errored = true;
      }

      assert.isTrue(errored);
    });
  });

  describe(`## getSource`, () => {
    it('should be able to create a source and get it right after on same node', async () => {
      const sourceId = await client.sourceManager.createSource(configs.websocket);
      const source = client.sourceManager.getSource(sourceId);
      assert.isNotNull(source);
    });

    it(`should return owned state if source was created on same node + stream should be dispatched synchronously`, async () => {
      const sourceId = await client.sourceManager.createSource(configs.websocket);
      const source = await client.sourceManager.getSource(sourceId);
      assert.isTrue(source.isOwner);

      // ensure frame is dispatched synchronously
      const steps = [];
      source.onUpdate(updates => {
        if (updates.frame) {
          steps.push(2);
        }
      });

      steps.push(1);
      source.set({ frame: true });
      steps.push(3);
      assert.deepEqual(steps, [1, 2, 3]);
    });

    it(`should return attach state if "createSource" and "getSource" are called on different nodes`, async () => {
      const sourceId = await client.sourceManager.createSource(configs.websocket);
      const source = await server.sourceManager.getSource(sourceId);
      assert.isFalse(source.isOwner);
    });
  });

  describe(`## sourceExists`, () => {
    it('should work', async () => {
      const sourceId = await client.sourceManager.createSource(configs.websocket);

      assert.isFalse(client.sourceManager.sourceExists('does-exists'));
      assert.isTrue(client.sourceManager.sourceExists(sourceId));
    });
  });
});




