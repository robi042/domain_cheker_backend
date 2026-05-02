import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type DomainDocument = HydratedDocument<Domain> & { createdAt: Date };

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Domain {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, lowercase: true, trim: true })
  name: string;

  /**
   * Last normalized hostname list from crt.sh — used to compute NEW / REMOVED deltas
   * between discovery runs (security-style drift detection).
   */
  @Prop({ type: [String] })
  lastCrtShSnapshot?: string[];

  /** WHOIS + DNS + approximate hosting geo (filled by background worker). */
  @Prop({ type: MongooseSchema.Types.Mixed })
  intelligence?: Record<string, unknown>;
}

export const DomainSchema = SchemaFactory.createForClass(Domain);

DomainSchema.index({ userId: 1, name: 1 }, { unique: true });
