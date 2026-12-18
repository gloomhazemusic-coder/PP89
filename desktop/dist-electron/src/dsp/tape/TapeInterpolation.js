"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cubicHermiteInterpolate4 = cubicHermiteInterpolate4;
exports.cubicHermiteRead = cubicHermiteRead;
/**
 * Interpolación cúbica de Hermite / Catmull-Rom de 4 puntos sobre 4 muestras contiguas.
 */
function cubicHermiteInterpolate4(ym1, y0, y1, y2, t) {
    const c0 = y0;
    const c1 = 0.5 * (y1 - ym1);
    const c2 = ym1 - 2.5 * y0 + 2.0 * y1 - 0.5 * y2;
    const c3 = 0.5 * (y2 - ym1) + 1.5 * (y0 - y1);
    return ((c3 * t + c2) * t + c1) * t + c0;
}
/**
 * Lectura interpolada cúbica de Hermite directamente sobre un SparseTapeMedium
 * sin asignaciones de memoria en la ruta de audio.
 */
function cubicHermiteRead(medium, trackIndex, samplePos) {
    const i1 = Math.floor(samplePos);
    const t = samplePos - i1;
    const y0 = medium.readSample(trackIndex, i1 - 1);
    const y1 = medium.readSample(trackIndex, i1);
    const y2 = medium.readSample(trackIndex, i1 + 1);
    const y3 = medium.readSample(trackIndex, i1 + 2);
    return cubicHermiteInterpolate4(y0, y1, y2, y3, t);
}
