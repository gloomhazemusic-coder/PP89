"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAudioBufferSilent = isAudioBufferSilent;
/**
 * Comprueba en O(count) y sin asignaciones si un buffer de audio contiene
 * exclusivamente silencio numérico dentro de un umbral despreciable (<= 1e-12).
 */
function isAudioBufferSilent(buf, count) {
    if (!buf || count <= 0)
        return true;
    const len = Math.min(count, buf.length);
    for (let i = 0; i < len; i++) {
        const v = buf[i];
        if (!(v <= 1e-12 && v >= -1e-12))
            return false;
    }
    return true;
}
