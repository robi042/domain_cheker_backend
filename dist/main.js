"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidUnknownValues: false,
    }));
    const origin = process.env.CORS_ORIGIN || 'http://localhost:3000';
    app.enableCors({
        origin: origin.split(',').map((s) => s.trim()),
        credentials: true,
    });
    const port = +(process.env.PORT || '4000');
    await app.listen(port);
    common_1.Logger.log(`HTTP listening on ${port}`, 'Bootstrap');
}
bootstrap();
//# sourceMappingURL=main.js.map