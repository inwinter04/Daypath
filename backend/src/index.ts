// 应用入口：注册中间件与路由
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { logger, morganStream } from './lib/logger.js';
import { config } from './config/index.js';
import { router as apiV1 } from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// 安全、跨域、JSON解析与日志
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('combined', { stream: morganStream as any }));

// API v1 路由前缀
// Swagger 文档：提供交互式API文档（基于 OpenAPI 合约）
import swaggerUi from 'swagger-ui-express';
import fs from 'fs';
import path from 'path';
// 本地内置 OpenAPI JSON（避免依赖 .specify 临时目录）；可通过环境变量 OPENAPI_PATH 覆盖
const moduleDir = path.dirname(new URL(import.meta.url).pathname);
const defaultOpenapiPath = path.resolve(moduleDir, './docs/openapi.json');
let openapiDoc: any = { openapi: '3.0.3', info: { title: 'Daypath API', version: '0.1.0' } };
try {
  const customPath = process.env.OPENAPI_PATH || defaultOpenapiPath;
  if (fs.existsSync(customPath)) {
    const file = fs.readFileSync(customPath, 'utf-8');
    openapiDoc = JSON.parse(file);
  }
} catch {}
app.use('/v1/docs', swaggerUi.serve, swaggerUi.setup(openapiDoc, { swaggerOptions: { persistAuthorization: true } }));

app.use('/v1', apiV1);

// 全局错误处理
app.use(errorHandler);

// 仅导出 app，便于测试与独立启动
export default app;

// 可选：当以独立进程运行时启动HTTP服务
if (process.env.NODE_ENV !== 'test') {
  const port = config.port;
  app.listen(port, () => {
    logger.info('server.start', { port });
  });
}
