import fs from "fs";
import winston from "winston"
import "winston-daily-rotate-file"
import path from "path";

// Ensure log dir exists
const logDir = "logs";
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
}

// Define log format
// const logFormat = winston.format.combine(
//     winston.format.timestamp({format: "YYYY-MM-DD HH:mm:ss"}),
//     winston.format.printf(({level, message, timestamp})=>{
//         return `[${timestamp}] ${level.toUpperCase()}: ${message}}`;
//     })
// )

// Rotate combined logs daily
const dailyRotateTransport = new winston.transports.DailyRotateFile({
    filename: path.join(logDir, "combined-%DATE%.log"),
    datePattern: "YYYY-MM-DD",
    zippedArchive: true,
    maxSize: "20m",
    maxFiles: "14d",
    level: "info",
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
    )
})

// Rotate error logs daily
const dailyErrorTransport = new winston.transports.DailyRotateFile({
    filename: path.join(logDir, "error-%DATE%.log"),
    datePattern: "YYYY-MM-DD",
    zippedArchive: true,
    maxSize: "20m",
    maxFiles: "14d",
    level: "error",
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
    ),
})

// Console for dev
const consoleTransport = new winston.transports.Console({
    format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
    )
})
// Create logger instance
const logger = winston.createLogger({
    level: "info", //default log level
    transports: [
        dailyRotateTransport,
        dailyErrorTransport,
        consoleTransport
    ]
})

export default logger;