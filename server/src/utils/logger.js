"use strict";
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const winston_1 = __importDefault(require("winston"));
const { align, json, combine, colorize, timestamp, errors, prettyPrint, printf, } = winston_1.default.format;
const customFormat = combine(colorize(), json(), 
//align(),
timestamp({
    format: "YYYY-MM-DD hh:mm:ss A",
}), prettyPrint(), errors({ stack: true }), printf((_a) => {
    var { level, message, timestamp, service, stack, type, code } = _a, meta = __rest(_a, ["level", "message", "timestamp", "service", "stack", "type", "code"]);
    const error = stack
        ? `${message}\n[type: ${type}] [code: ${code}]\n${stack}`
        : "";
    return `${timestamp} [${level}] [${service}] ${error || message} [${JSON.stringify(meta)}]`;
}));
const createLogger = (serviceName) => {
    return winston_1.default.createLogger({
        level: "info",
        format: customFormat,
        defaultMeta: { service: serviceName },
        transports: [
            new winston_1.default.transports.Console({
                format: customFormat,
            }),
        ],
    });
};
exports.default = createLogger;
