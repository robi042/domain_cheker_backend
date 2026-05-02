import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type SubdomainStatus = 'active' | 'expired';

export type SubdomainSource = 'discovery' | 'manual';

export type SubdomainDocument = HydratedDocument<Subdomain>;

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class Subdomain {
  @Prop({ type: Types.ObjectId, ref: 'Domain', required: true, index: true })
  domainId: Types.ObjectId;

  @Prop({ required: true, lowercase: true, trim: true })
  name: string;

  /** How the row was created — manual rows are excluded from “removed from CT” deltas. */
  @Prop({ type: String, enum: ['discovery', 'manual'], default: 'discovery' })
  source: SubdomainSource;

  @Prop({ type: Date })
  lastSeenInDiscoveryAt?: Date;

  /** Set when host drops out of CT poll; cleared when it reappears. */
  @Prop({ type: Date })
  absentFromDiscoverySince?: Date;

  @Prop({ type: Date })
  sslExpireAt?: Date;

  /** Certificate valid-from (from TLS peer cert `valid_from`). */
  @Prop({ type: Date })
  sslIssuedAt?: Date;

  /** Issuer DN summary (from TLS peer cert `issuer`). */
  @Prop({ type: String })
  sslIssuer?: string;

  @Prop({ type: Date })
  lastCheckedAt?: Date;

  @Prop({ type: String, enum: ['active', 'expired'], default: 'active' })
  status: SubdomainStatus;

  /** 0–100 composite SSL health score (worker-computed). */
  @Prop({ type: Number, min: 0, max: 100 })
  sslHealthScore?: number;

  /** e.g. Low Risk, Medium Risk */
  @Prop({ type: String })
  sslHealthStatus?: string;

  /** Detailed breakdown for UI tooltips / transparency */
  @Prop({ type: MongooseSchema.Types.Mixed })
  sslHealthBreakdown?: Record<string, unknown>;

  /** Remote IP observed during the last TLS handshake (best-effort). */
  @Prop({ type: String })
  lastTlsPeerIp?: string;
}

export const SubdomainSchema = SchemaFactory.createForClass(Subdomain);

SubdomainSchema.index({ domainId: 1, name: 1 }, { unique: true });
