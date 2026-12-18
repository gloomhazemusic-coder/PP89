"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createChannelEqualizer = createChannelEqualizer;
const BaxandallEq144_1 = require("./BaxandallEq144");
const EqClarion5500_1 = require("./EqClarion5500");
const EqFostex250_1 = require("./EqFostex250");
const EqFostexX15_1 = require("./EqFostexX15");
const EqNoneBypass_1 = require("./EqNoneBypass");
const EqYamahaMm30_1 = require("./EqYamahaMm30");
const ParametricEq244_1 = require("./ParametricEq244");
const ParametricEq246_1 = require("./ParametricEq246");
/**
 * Crea el ecualizador físico de canal correspondiente a la topología y circuito
 * declarados en `EqualizerHardwareConfig`, conservando intactas las curvas,
 * coeficientes y respuestas de cada modelo histórico.
 */
function createChannelEqualizer(sampleRate, eqConfig, noneBypassInstance) {
    if (eqConfig?.topology === 'none') {
        return noneBypassInstance ?? new EqNoneBypass_1.EqNoneBypass();
    }
    if (eqConfig?.topology === 'two-band-shelving') {
        return new BaxandallEq144_1.BaxandallEq144(sampleRate, eqConfig);
    }
    if (eqConfig?.topology === 'two-band-shelf-peak') {
        return new EqFostex250_1.EqFostex250(sampleRate, eqConfig);
    }
    if (eqConfig?.topology === 'single-band-high-shelf') {
        return new EqYamahaMm30_1.EqYamahaMm30(sampleRate, eqConfig);
    }
    if (eqConfig?.topology === 'two-band-bass-treble') {
        if (eqConfig.circuitModel === 'fostex-x15') {
            return new EqFostexX15_1.EqFostexX15(sampleRate, eqConfig);
        }
        return new EqClarion5500_1.EqClarion5500(sampleRate, eqConfig);
    }
    if (eqConfig?.circuitModel === 'tascam-246') {
        return new ParametricEq246_1.ParametricEq246(sampleRate, eqConfig);
    }
    return new ParametricEq244_1.ParametricEq244(sampleRate, eqConfig);
}
