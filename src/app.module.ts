import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ApiKeyGuard } from './auth/guards/api-key.guard';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor';
import { MessagesService } from './common/messages/messages.service';
import { EventsModule } from './events/events.module';
import { MatchesModule } from './matches/matches.module';
import yamlLoader from './config/yaml.loader';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      load: [yamlLoader],
    }),
    EventsModule,
    MatchesModule,
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => {
        const mongoUri = cfg.get<string>('MONGO_URI');

        if (mongoUri) {
          return { uri: mongoUri };
        }

        const user = cfg.get<string>('MONGO_USER');
        const password = cfg.get<string>('MONGO_PASSWORD');
        const host = cfg.get<string>('mongodb.host');
        const port = cfg.get<string>('mongodb.port');
        const database = cfg.get<string>('mongodb.database');
        const authSource = cfg.get<string>('mongodb.authSource');

        const credentials =
          user && password
            ? `${encodeURIComponent(user)}:${encodeURIComponent(password)}@`
            : '';

        const authParam = credentials ? `?authSource=${authSource}` : '';

        return {
          uri: `mongodb://${credentials}${host}:${port}/${database}${authParam}`,
        };
      },
    }),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    MessagesService,
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    {
      provide: APP_GUARD,
      useClass: ApiKeyGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TimeoutInterceptor,
    },
  ],
})
export class AppModule {}
