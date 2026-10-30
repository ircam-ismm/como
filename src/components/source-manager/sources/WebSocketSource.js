
import AbstractSource from './AbstractSource.js';
import os from 'node:os';

const DEFAULT_ACTIVE_TIMEOUT_MS = 500;

export default class WebSocketSource extends AbstractSource {
  static type = 'websocket';

  #server;
  #config;

  #activeTimeoutPeriod;
  #activeTimeoutId;

  constructor(como, server, config) {
    super(como);

    this.#server = server;
    this.#config = config;
  }

  async init() {
    this.#activeTimeoutPeriod = this.#config.activeTimeout || DEFAULT_ACTIVE_TIMEOUT_MS;

    const state = await this.como.stateManager.create(`${this.como.sourceManager.name}:source`, {
      id: this.#config.id,
      type: WebSocketSource.type,
      nodeId: this.como.nodeId,
      infos: {
        port: this.#config.port,
      },
    });

    super.init(state);

    this.#server.on('message', this.#onMessage);

    return true;
  }

  async delete() {
    clearTimeout(this.#activeTimeoutId);
    this.#server.off('message', this.#onMessage);

    await this.state.delete();
  }

  #onMessage = (frame) => {
    if (frame.id === this.#config.id) {
      clearTimeout(this.#activeTimeoutId);

      if (!this.state.get('active')) {
        this.state.set({ active: true });
      }

      this.#activeTimeoutId = setTimeout(() => {
        this.state.set({ active: false });
      }, this.#activeTimeoutPeriod);

      // source frames are multichannel, so we wrap in an array
      this.state.set({ frame: [frame] });
    }
  };
}
