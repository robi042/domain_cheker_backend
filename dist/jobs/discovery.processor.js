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
var DiscoveryProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscoveryProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const queues_1 = require("../common/constants/queues");
const discovery_runner_service_1 = require("../modules/discovery/discovery-runner.service");
let DiscoveryProcessor = DiscoveryProcessor_1 = class DiscoveryProcessor extends bullmq_1.WorkerHost {
    runner;
    log = new common_1.Logger(DiscoveryProcessor_1.name);
    constructor(runner) {
        super();
        this.runner = runner;
    }
    async process(job) {
        const { domainId } = job.data;
        this.log.log(`Processing discovery-queue job id=${job.id} domainId=${domainId}`);
        await this.runner.runForDomainId(domainId);
    }
};
exports.DiscoveryProcessor = DiscoveryProcessor;
exports.DiscoveryProcessor = DiscoveryProcessor = DiscoveryProcessor_1 = __decorate([
    (0, bullmq_1.Processor)(queues_1.DISCOVERY_QUEUE),
    __metadata("design:paramtypes", [discovery_runner_service_1.DiscoveryRunnerService])
], DiscoveryProcessor);
//# sourceMappingURL=discovery.processor.js.map