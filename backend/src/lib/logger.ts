// 结构化日志：winston 封装，统一 JSON 输出
import winston from 'winston';

// 日志级别从环境变量继承，默认 info
const level = process.env.LOG_LEVEL || 'info';

export const logger = winston.createLogger({
  level,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [new winston.transports.Console()],
});

// 供 morgan 使用的输出流（写入 info 级别）
export const morganStream = {
  write: (message: string) => {
    // 去除末尾换行，归一化消息内容
    logger.info(message.trim(), { source: 'http' });
  },
};
