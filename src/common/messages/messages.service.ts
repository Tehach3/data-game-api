import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { existsSync, readFileSync, watchFile } from 'fs';
import { resolve } from 'path';

@Injectable()
export class MessagesService implements OnModuleInit {
  private readonly logger = new Logger(MessagesService.name);
  private messages: Record<string, string> = {};
  private filePath: string;

  constructor(private readonly cfg: ConfigService) {}

  onModuleInit(): void {
    this.filePath = resolve(
      process.cwd(),
      this.cfg.get<string>('messages.filePath') ?? './messages.properties',
    );
    this.load();
    this.watchChanges();
  }

  get(key: string, fallback?: string): string {
    return this.messages[key] ?? fallback ?? key;
  }

  private load(): void {
    if (!existsSync(this.filePath)) {
      this.logger.warn(`messages.properties no encontrado en: ${this.filePath}`);
      return;
    }

    const content = readFileSync(this.filePath, 'utf8');
    this.messages = this.parse(content);
    this.logger.log(`${Object.keys(this.messages).length} mensajes cargados desde ${this.filePath}`);
  }

  private watchChanges(): void {
    if (!existsSync(this.filePath)) return;

    watchFile(this.filePath, { interval: 5000 }, () => {
      this.logger.log('messages.properties modificado — recargando mensajes...');
      this.load();
    });
  }

  private parse(content: string): Record<string, string> {
    const result: Record<string, string> = {};

    for (const raw of content.split('\n')) {
      const line = raw.trim();
      if (!line || line.startsWith('#') || line.startsWith('!')) continue;

      const eqIndex = line.indexOf('=');
      if (eqIndex === -1) continue;

      const key = line.substring(0, eqIndex).trim();
      const value = line.substring(eqIndex + 1).trim();
      if (key) result[key] = value;
    }

    return result;
  }
}
