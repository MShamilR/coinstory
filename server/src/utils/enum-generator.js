"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const createEnumObject = (values) => {
    const obj = {};
    for (const value of values) {
        obj[value.toLocaleUpperCase()] = value;
    }
    return obj;
};
exports.default = createEnumObject;
