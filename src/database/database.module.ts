import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],

      inject: [ConfigService],

      useFactory: (configService: ConfigService) => ({
        type: 'postgres',

        host: configService.getOrThrow<string>('DATABASE_HOST'),

        port: Number(configService.getOrThrow<string>('DATABASE_PORT')),

        username: configService.getOrThrow<string>('DATABASE_USERNAME'),

        password: configService.getOrThrow<string>('DATABASE_PASSWORD'),

        database: configService.getOrThrow<string>('DATABASE_DATABASE'),

        autoLoadEntities: configService.getOrThrow<boolean>(
          'DATABASE_AUTOLOAD_ENTITY',
        ),

        synchronize: configService.getOrThrow<boolean>('DATABASE_SYNCHRONIZE'),

        logging: configService.getOrThrow<boolean>('DATABASE_LOGGING'),
      }),
    }),
  ],
})
export class DatabaseModule {}
