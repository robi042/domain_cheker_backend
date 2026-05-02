"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const httpLog = new common_1.Logger('HTTP');
    app.use((req, res, next) => {
        const start = Date.now();
        res.on('finish', () => {
            httpLog.log(`${req.method} ${req.originalUrl ?? req.url} ${res.statusCode} +${Date.now() - start}ms`);
        });
        next();
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidUnknownValues: false,
    }));
    app.enableCors({
        origin: true,
        credentials: true,
    });
    const port = +(process.env.PORT || '4000');
    await app.listen(port);
    common_1.Logger.log(`HTTP listening on ${port}`, 'Bootstrap');
}
bootstrap();
//# sourceMappingURL=main.js.map