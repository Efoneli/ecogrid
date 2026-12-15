import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';

import { connect } from 'mqtt';
import type { MqttClient } from 'mqtt';

import { TelemetryService } from './telemetry.service.js';

import { telemetrySchema } from './dto/telemetry.dto.js';

@Injectable()
export class MqttService
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(
    MqttService.name,
  );

  private client?: MqttClient;

  private connected = false;
  private subscribed = false;

  private receivedMessages = 0;
  private insertedMessages = 0;
  private duplicateMessages = 0;
  private rejectedMessages = 0;

  private lastMessageAt: string | null = null;

  constructor(
    private readonly telemetryService: TelemetryService,
  ) {}

  onModuleInit() {
    if (process.env.MQTT_ENABLED !== 'true') {
      this.logger.warn('MQTT integration disabled');
      return;
    }

    const url =
      process.env.MQTT_URL ??
      'mqtt://127.0.0.1:1884';

    const topic =
      process.env.MQTT_TOPIC ??
      'ecogrid/meters/+/telemetry';

    this.client = connect(url, {
      clientId:
        process.env.MQTT_CLIENT_ID ??
        'ecogrid-backend',

      clean: true,
      reconnectPeriod: 5000,
      connectTimeout: 10000,
      keepalive: 30,
    });

    this.client.on('connect', () => {
      this.connected = true;

      this.logger.log(
        `Connected to MQTT broker: ${url}`,
      );

      this.client?.subscribe(
        topic,
        { qos: 1 },
        (error, granted) => {
          if (
            error ||
            !granted?.length ||
            granted.some((item) => item.qos === 128)
          ) {
            this.subscribed = false;

            this.logger.error(
              error?.message ?? 'Subscription rejected',
            );

            return;
          }

          this.subscribed = true;

          this.logger.log(
            `Subscribed to ${topic}`,
          );
        },
      );
    });

    this.client.on('message', (topic, payload) => {
      void this.handleMessage(
        topic,
        payload.toString(),
      );
    });

    this.client.on('reconnect', () => {
      this.logger.warn(
        'Reconnecting to MQTT broker',
      );
    });

    this.client.on('offline', () => {
      this.connected = false;
      this.subscribed = false;

      this.logger.warn('MQTT broker offline');
    });

    this.client.on('close', () => {
      this.connected = false;
      this.subscribed = false;
    });

    this.client.on('error', (error) => {
      this.logger.error(
        `MQTT error: ${error.message}`,
      );
    });
  }

  private async handleMessage(
    topic: string,
    payload: string,
  ) {
    this.receivedMessages++;

    this.lastMessageAt = new Date().toISOString();

    try {
      const raw: unknown = JSON.parse(payload);

      const validation =
        telemetrySchema.safeParse(raw);

      if (!validation.success) {
        throw new Error(
          validation.error.message,
        );
      }

      const data = validation.data;

      const topicDeviceId = topic.split('/')[2];

      if (topicDeviceId !== data.device_id) {
        throw new Error(
          'Topic and payload device IDs do not match',
        );
      }

      const result =
        await this.telemetryService.ingest(data);

      if (result.inserted) {
        this.insertedMessages++;

        if (this.insertedMessages % 24 === 0) {
          this.logger.log(
            `Stored ${this.insertedMessages} live readings`,
          );
        }
      } else {
        this.duplicateMessages++;
      }
    } catch (error) {
      this.rejectedMessages++;

      this.logger.error(
        `Rejected telemetry: ${
          error instanceof Error
            ? error.message
            : String(error)
        }`,
      );
    }
  }

  getStatus() {
    return {
      enabled:
        process.env.MQTT_ENABLED === 'true',

      connected: this.connected,

      subscribed: this.subscribed,

      broker:
        process.env.MQTT_URL ??
        'mqtt://127.0.0.1:1884',

      receivedMessages: this.receivedMessages,

      insertedMessages: this.insertedMessages,

      duplicateMessages: this.duplicateMessages,

      rejectedMessages: this.rejectedMessages,

      lastMessageAt: this.lastMessageAt,
    };
  }

  onModuleDestroy() {
    this.client?.end(true);
  }
}
