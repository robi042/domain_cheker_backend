import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
export type SubdomainStatus = 'active' | 'expired';
export type SubdomainSource = 'discovery' | 'manual';
export type SubdomainDocument = HydratedDocument<Subdomain>;
export declare class Subdomain {
    domainId: Types.ObjectId;
    name: string;
    source: SubdomainSource;
    lastSeenInDiscoveryAt?: Date;
    absentFromDiscoverySince?: Date;
    sslExpireAt?: Date;
    sslIssuedAt?: Date;
    sslIssuer?: string;
    lastCheckedAt?: Date;
    status: SubdomainStatus;
    sslHealthScore?: number;
    sslHealthStatus?: string;
    sslHealthBreakdown?: Record<string, unknown>;
    lastTlsPeerIp?: string;
}
export declare const SubdomainSchema: MongooseSchema<Subdomain, import("mongoose").Model<Subdomain, any, any, any, any, any, Subdomain>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Subdomain, import("mongoose").Document<unknown, {}, Subdomain, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Subdomain & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    domainId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Subdomain, import("mongoose").Document<unknown, {}, Subdomain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Subdomain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    name?: import("mongoose").SchemaDefinitionProperty<string, Subdomain, import("mongoose").Document<unknown, {}, Subdomain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Subdomain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    source?: import("mongoose").SchemaDefinitionProperty<SubdomainSource, Subdomain, import("mongoose").Document<unknown, {}, Subdomain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Subdomain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    lastSeenInDiscoveryAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Subdomain, import("mongoose").Document<unknown, {}, Subdomain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Subdomain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    absentFromDiscoverySince?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Subdomain, import("mongoose").Document<unknown, {}, Subdomain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Subdomain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    sslExpireAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Subdomain, import("mongoose").Document<unknown, {}, Subdomain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Subdomain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    sslIssuedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Subdomain, import("mongoose").Document<unknown, {}, Subdomain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Subdomain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    sslIssuer?: import("mongoose").SchemaDefinitionProperty<string | undefined, Subdomain, import("mongoose").Document<unknown, {}, Subdomain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Subdomain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    lastCheckedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Subdomain, import("mongoose").Document<unknown, {}, Subdomain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Subdomain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<SubdomainStatus, Subdomain, import("mongoose").Document<unknown, {}, Subdomain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Subdomain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    sslHealthScore?: import("mongoose").SchemaDefinitionProperty<number | undefined, Subdomain, import("mongoose").Document<unknown, {}, Subdomain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Subdomain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    sslHealthStatus?: import("mongoose").SchemaDefinitionProperty<string | undefined, Subdomain, import("mongoose").Document<unknown, {}, Subdomain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Subdomain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    sslHealthBreakdown?: import("mongoose").SchemaDefinitionProperty<Record<string, unknown> | undefined, Subdomain, import("mongoose").Document<unknown, {}, Subdomain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Subdomain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    lastTlsPeerIp?: import("mongoose").SchemaDefinitionProperty<string | undefined, Subdomain, import("mongoose").Document<unknown, {}, Subdomain, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Subdomain & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, Subdomain>;
