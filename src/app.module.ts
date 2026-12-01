import { Module } from '@nestjs/common';
import { EventsModule } from './events/events.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [EventsModule, BookingsModule, ConfigModule.forRoot({ isGlobal: true })],
})
export class AppModule {}
