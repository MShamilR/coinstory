"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateId = void 0;
const generateId = (prefix, charLength, current) => {
    const paddedNumber = String(current).padStart(charLength - prefix.length, "0");
    return prefix + paddedNumber;
};
exports.generateId = generateId;
exports.default = exports.generateId;
