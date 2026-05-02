"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpstashRedisService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const redis_1 = require("@upstash/redis");
let UpstashRedisService = class UpstashRedisService {
    client;
    constructor(config) {
        const url = config.get('UPSTASH_REDIS_REST_URL')?.trim();
        const token = config.get('UPSTASH_REDIS_REST_TOKEN')?.trim();
        this.client = url && token ? new redis_1.Redis({ url, token }) : null;
    }
    get enabled() {
        return this.client !== null;
    }
    requireClient() {
        if (!this.client) {
            throw new Error('Upstash REST Redis is not configured. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.');
        }
        return this.client;
    }
};
exports.UpstashRedisService = UpstashRedisService;
exports.UpstashRedisService = UpstashRedisService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], UpstashRedisService);
//# sourceMappingURL=upstash-redis.service.js.map