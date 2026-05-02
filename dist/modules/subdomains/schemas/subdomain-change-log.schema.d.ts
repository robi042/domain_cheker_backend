import { HydratedDocument, Types } from 'mongoose';
export type SubdomainChangeLogDocument = HydratedDocument<SubdomainChangeLog>;
export declare class SubdomainChangeLog {
    domainId: Types.ObjectId;
    addedHosts: string[];
    removedHosts: string[];
    source: string;
}
export declare const SubdomainChangeLogSchema: import("mongoose").Schema<SubdomainChangeLog, import("mongoose").Model<SubdomainChangeLog, any, any, any, any, any, SubdomainChangeLog>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, SubdomainChangeLog, import("mongoose").Document<unknown, {}, SubdomainChangeLog, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<SubdomainChangeLog & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    domainId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, SubdomainChangeLog, import("mongoose").Document<unknown, {}, SubdomainChangeLog, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SubdomainChangeLog & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    addedHosts?: import("mongoose").SchemaDefinitionProperty<string[], SubdomainChangeLog, import("mongoose").Document<unknown, {}, SubdomainChangeLog, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SubdomainChangeLog & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    removedHosts?: import("mongoose").SchemaDefinitionProperty<string[], SubdomainChangeLog, import("mongoose").Document<unknown, {}, SubdomainChangeLog, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SubdomainChangeLog & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    source?: import("mongoose").SchemaDefinitionProperty<string, SubdomainChangeLog, import("mongoose").Document<unknown, {}, SubdomainChangeLog, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SubdomainChangeLog & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, SubdomainChangeLog>;
