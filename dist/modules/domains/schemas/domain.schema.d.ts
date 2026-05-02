import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
export type DomainDocument = HydratedDocument<Domain> & {
    createdAt: Date;
};
export declare class Domain {
    userId: Types.ObjectId;
    name: string;
    lastCrtShSnapshot?: string[];
    intelligence?: Record<string, unknown>;
}
export declare const DomainSchema: MongooseSchema<Domain, import("mongoose").Model<Domain, any, any, any, any, any, Domain>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Domain, import("mongoose").Document<unknown, {}, Domain, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Domain & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    userId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Domain, import("mongoose").Document<unknown, {}, Domain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Domain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    name?: import("mongoose").SchemaDefinitionProperty<string, Domain, import("mongoose").Document<unknown, {}, Domain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Domain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    lastCrtShSnapshot?: import("mongoose").SchemaDefinitionProperty<string[] | undefined, Domain, import("mongoose").Document<unknown, {}, Domain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Domain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    intelligence?: import("mongoose").SchemaDefinitionProperty<Record<string, unknown> | undefined, Domain, import("mongoose").Document<unknown, {}, Domain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Domain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, Domain>;
