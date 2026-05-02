import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type SubdomainChangeLogDocument = HydratedDocument<SubdomainChangeLog>;

@Schema({ timestamps: { createdAt: true, updatedAt: false } })
export class SubdomainChangeLog {
  @Prop({ type: Types.ObjectId, ref: 'Domain', required: true, index: true })
  domainId: Types.ObjectId;

  /** Hostnames newly seen in Certificate Transparency vs previous poll. */
  @Prop({ type: [String], default: [] })
  addedHosts: string[];

  /** Hostnames present in previous CT poll but missing in this poll. */
  @Prop({ type: [String], default: [] })
  removedHosts: string[];

  @Prop({ type: String, default: 'crt_sh' })
  source: string;
}

export const SubdomainChangeLogSchema = SchemaFactory.createForClass(SubdomainChangeLog);

SubdomainChangeLogSchema.index({ domainId: 1, createdAt: -1 });
