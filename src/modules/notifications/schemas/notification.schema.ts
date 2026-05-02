import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type NotificationType = '7_days' | '3_days' | 'expired';

export type NotificationDocument = HydratedDocument<Notification>;

@Schema({ timestamps: false })
export class Notification {
  @Prop({ type: Types.ObjectId, ref: 'Subdomain', required: true, index: true })
  subdomainId: Types.ObjectId;

  @Prop({ type: String, enum: ['7_days', '3_days', 'expired'], required: true })
  type: NotificationType;

  @Prop({ type: Date, required: true })
  sentAt: Date;

  /** Certificate expiry this notification referred to (dedupe across renewals). */
  @Prop({ type: Date })
  certExpiresAt?: Date;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
