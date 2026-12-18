"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.STANDARD_1875_IPS_METERS_PER_SEC = void 0;
exports.resolveMachineHeadModelId = resolveMachineHeadModelId;
exports.resolveMachineRecordHeadPlacement = resolveMachineRecordHeadPlacement;
exports.resolveDefaultRecordNrForMachine = resolveDefaultRecordNrForMachine;
exports.createRecordNrEncoderForSystem = createRecordNrEncoderForSystem;
exports.resolveActiveNominalSpeedMetersPerSec = resolveActiveNominalSpeedMetersPerSec;
exports.buildTeac144HeadStageParams = buildTeac144HeadStageParams;
exports.buildTascam244HeadStageParams = buildTascam244HeadStageParams;
exports.buildFostex250HeadStageParams = buildFostex250HeadStageParams;
exports.buildYamahaMt44HeadStageParams = buildYamahaMt44HeadStageParams;
exports.buildCutecMr402HeadStageParams = buildCutecMr402HeadStageParams;
exports.buildClarionXd5500HeadStageParams = buildClarionXd5500HeadStageParams;
exports.buildGenericPermalloyHeadStageParams = buildGenericPermalloyHeadStageParams;
exports.resolveMachineTapeContract = resolveMachineTapeContract;
exports.validateMachineTapeContract = validateMachineTapeContract;
exports.createMachineTapePrintChannel = createMachineTapePrintChannel;
const CassetteFormat_1 = require("../cassette/CassetteFormat");
const ClarionXd5500HeadStage_1 = require("../dsp/heads/ClarionXd5500HeadStage");
const CutecMr402HeadStage_1 = require("../dsp/heads/CutecMr402HeadStage");
const Fostex250HeadStage_1 = require("../dsp/heads/Fostex250HeadStage");
const HeadStage_1 = require("../dsp/heads/HeadStage");
const Tascam244Head5600064600_1 = require("../dsp/heads/Tascam244Head5600064600");
const Teac144Head60574550_1 = require("../dsp/heads/Teac144Head60574550");
const YamahaMt44HeadStage_1 = require("../dsp/heads/YamahaMt44HeadStage");
const DbxTypeII_1 = require("../dsp/noise-reduction/DbxTypeII");
const DolbyB_1 = require("../dsp/noise-reduction/DolbyB");
const DolbyC_1 = require("../dsp/noise-reduction/DolbyC");
const Mt44DolbyNe652_1 = require("../dsp/noise-reduction/Mt44DolbyNe652");
const MagneticTapeStage_1 = require("../dsp/tape/MagneticTapeStage");
const Mt44MagneticTapeProcessor_1 = require("../dsp/tape/Mt44MagneticTapeProcessor");
const MachineHardwareConfig_1 = require("./MachineHardwareConfig");
exports.STANDARD_1875_IPS_METERS_PER_SEC = 0.047625;
function resolveMachineHeadModelId(machineId) {
    switch (machineId) {
        case 'teac-144':
            return 'teac-144';
        case 'tascam-244':
            return 'tascam-244';
        case 'fostex-250':
            return 'fostex-250';
        case 'yamaha-mt44':
            return 'yamaha-mt44';
        case 'cutec-mr402':
            return 'cutec-mr402';
        case 'clarion-5500':
            return 'clarion-5500';
        default:
            return 'generic';
    }
}
function resolveMachineRecordHeadPlacement(headModelId) {
    if (headModelId === 'clarion-5500')
        return 'pre-tape';
    if (headModelId === 'generic')
        return 'none';
    return 'post-tape';
}
function resolveDefaultRecordNrForMachine(cfg) {
    if (cfg.noiseReduction.system === 'dbx-type-ii' && cfg.noiseReduction.enabledByDefault) {
        return 'dbx-type-ii';
    }
    if (cfg.noiseReduction.system === 'dolby-c') {
        return 'dolby-c';
    }
    if (cfg.noiseReduction.system === 'dolby-b' && cfg.noiseReduction.enabledByDefault) {
        return 'dolby-b';
    }
    if (cfg.noiseReduction.system === 'dolby-b-c') {
        return 'dolby-b';
    }
    return 'none';
}
function createRecordNrEncoderForSystem(sampleRate, cfg, nrSystem) {
    if (nrSystem === 'dbx-type-ii') {
        return new DbxTypeII_1.DbxTypeIIEncoder(sampleRate);
    }
    if (nrSystem === 'dolby-c') {
        return new DolbyC_1.DolbyCEncoder(sampleRate);
    }
    if (nrSystem === 'dolby-b') {
        if (cfg.identity.machineId === 'yamaha-mt44') {
            const mtCh = new Mt44DolbyNe652_1.Mt44DolbyNe652Channel(sampleRate);
            mtCh.setMode('dolby-b');
            return {
                processSample: (x) => mtCh.processEncodeSample(x),
                processBlock: (src, dst, count, scale = 1) => mtCh.processEncodeBlock(src, dst, count, scale),
            };
        }
        if (cfg.identity.machineId === 'fostex-x15') {
            return new DolbyB_1.DolbyBEncoder(sampleRate, DolbyB_1.FOSTEX_X15_DOLBY_B_CONFIG);
        }
        return new DolbyB_1.DolbyBEncoder(sampleRate);
    }
    return null;
}
function resolveActiveNominalSpeedMetersPerSec(cfg, activeTapeSpeedIps) {
    if (cfg.controls.hasDualTapeSpeed && activeTapeSpeedIps === 1.875) {
        return exports.STANDARD_1875_IPS_METERS_PER_SEC;
    }
    return cfg.tapeSpeed.nominalSpeedMetersPerSec;
}
function buildTeac144HeadStageParams(cfg) {
    return {
        nominalSpeedMetersPerSec: cfg.transport.nominalSpeedCmPerSec.value / 100,
        effectiveGapMeters: cfg.heads.effectiveGapMeters.value,
        headBumpFreqHz: cfg.heads.headBumpFreqHz?.value,
        headBumpGainDb: cfg.heads.headBumpGainDb?.value,
        headBumpQ: cfg.heads.headBumpQ?.value,
        nominalAzimuthLossDb: cfg.heads.nominalAzimuthLossDb?.value,
        azimuthSensitivityScale: cfg.heads.azimuthSensitivityScale?.value,
        recordCoreLossCornerHz: cfg.heads.recordCoreLossCornerHz?.value,
        playbackCoreLossCornerHz: cfg.heads.playbackCoreLossCornerHz?.value,
        wallaceFilterQ: cfg.heads.wallaceFilterQ?.value,
    };
}
function buildTascam244HeadStageParams(cfg) {
    return {
        nominalSpeedMetersPerSec: cfg.transport.nominalSpeedCmPerSec.value / 100,
        prototypeGapMeters: cfg.heads.prototypeGapMeters?.value,
        headBumpFreqHz: cfg.heads.headBumpFreqHz?.value,
        headBumpGainDb: cfg.heads.headBumpGainDb?.value,
        headBumpQ: cfg.heads.headBumpQ?.value,
        nominalAzimuthLossDb: cfg.heads.nominalAzimuthLossDb?.value,
        azimuthSensitivityScale: cfg.heads.azimuthSensitivityScale?.value,
        recordCoreLossCornerHz: cfg.heads.recordCoreLossCornerHz?.value,
        playbackCoreLossCornerHz: cfg.heads.playbackCoreLossCornerHz?.value,
    };
}
function buildFostex250HeadStageParams(cfg) {
    return {
        nominalSpeedMetersPerSec: cfg.transport.nominalSpeedCmPerSec.value / 100,
        prototypeGapMeters: cfg.heads.prototypeGapMeters?.value,
        headBumpFreqHz: cfg.heads.headBumpFreqHz?.value,
        headBumpGainDb: cfg.heads.headBumpGainDb?.value,
        headBumpQ: cfg.heads.headBumpQ?.value,
        nominalAzimuthLossDb: cfg.heads.nominalAzimuthLossDb?.value,
        azimuthSensitivityScale: cfg.heads.azimuthSensitivityScale?.value,
        recordCoreLossCornerHz: cfg.heads.recordCoreLossCornerHz?.value,
        playbackCoreLossCornerHz: cfg.heads.playbackCoreLossCornerHz?.value,
    };
}
function buildYamahaMt44HeadStageParams(cfg) {
    return {
        nominalSpeedMetersPerSec: YamahaMt44HeadStage_1.YAMAHA_MT44_HEAD_PROFILE.nominalSpeedMetersPerSec.value,
        prototypeGapMeters: cfg.heads.prototypeGapMeters?.value,
        headBumpFreqHz: cfg.heads.headBumpFreqHz?.value,
        headBumpGainDb: cfg.heads.headBumpGainDb?.value,
        headBumpQ: cfg.heads.headBumpQ?.value,
        nominalAzimuthLossDb: cfg.heads.nominalAzimuthLossDb?.value,
        azimuthSensitivityScale: cfg.heads.azimuthSensitivityScale?.value,
        recordCoreLossCornerHz: cfg.heads.recordCoreLossCornerHz?.value,
        playbackCoreLossCornerHz: cfg.heads.playbackCoreLossCornerHz?.value,
    };
}
function buildCutecMr402HeadStageParams(cfg) {
    return {
        nominalSpeedMetersPerSec: CutecMr402HeadStage_1.CUTEC_MR402_HEAD_PROFILE.nominalSpeedMetersPerSec.value,
        prototypeGapMeters: cfg.heads.prototypeGapMeters?.value,
        headBumpFreqHz: cfg.heads.headBumpFreqHz?.value,
        headBumpGainDb: cfg.heads.headBumpGainDb?.value,
        headBumpQ: cfg.heads.headBumpQ?.value,
        nominalAzimuthLossDb: cfg.heads.nominalAzimuthLossDb?.value,
        azimuthSensitivityScale: cfg.heads.azimuthSensitivityScale?.value,
        recordCoreLossCornerHz: cfg.heads.recordCoreLossCornerHz?.value,
        playbackCoreLossCornerHz: cfg.heads.playbackCoreLossCornerHz?.value,
    };
}
function buildClarionXd5500HeadStageParams(cfg) {
    return {
        nominalSpeedMetersPerSec: ClarionXd5500HeadStage_1.CLARION_XD5500_HEAD_PROFILE.nominalSpeedMetersPerSec.value,
        prototypeGapMeters: cfg.heads.effectiveGapMeters.value ?? cfg.heads.prototypeGapMeters?.value,
        eraseToRecGapMeters: cfg.heads.eraseToRecGapMeters?.value,
        headBumpFreqHz: cfg.heads.headBumpFreqHz?.value,
        headBumpGainDb: cfg.heads.headBumpGainDb?.value,
        headBumpQ: cfg.heads.headBumpQ?.value,
        nominalAzimuthLossDb: cfg.heads.nominalAzimuthLossDb?.value,
        azimuthSensitivityScale: cfg.heads.azimuthSensitivityScale?.value,
        recordCoreLossCornerHz: cfg.heads.recordCoreLossCornerHz?.value,
        playbackCoreLossCornerHz: cfg.heads.playbackCoreLossCornerHz?.value,
    };
}
function buildGenericPermalloyHeadStageParams(cfg) {
    return {
        nominalSpeedMetersPerSec: cfg.transport.nominalSpeedCmPerSec.value / 100,
        effectiveGapMeters: cfg.heads.effectiveGapMeters.value ?? cfg.heads.prototypeGapMeters?.value,
        headBumpFreqHz: cfg.heads.headBumpFreqHz?.value,
        headBumpGainDb: cfg.heads.headBumpGainDb?.value,
        nominalAzimuthLossDb: cfg.heads.nominalAzimuthLossDb?.value,
        azimuthSensitivityScale: cfg.heads.azimuthSensitivityScale?.value,
    };
}
function resolveMachineTapeContract(cfg) {
    const machineId = cfg.identity.machineId;
    const signalArchitecture = (0, MachineHardwareConfig_1.resolveSignalArchitecture)(cfg);
    const tapeGeometry = (0, CassetteFormat_1.getPhysicalTapeGeometry)(cfg.cassette.defaultFormatSpec.formatId);
    const headGeometry = (0, CassetteFormat_1.getMachineHeadGeometry)(cfg);
    const headModelId = resolveMachineHeadModelId(machineId);
    const recordHeadPlacement = resolveMachineRecordHeadPlacement(headModelId);
    const crosstalkFloorDb = (0, HeadStage_1.normalizeCrosstalkFloorDb)(cfg.heads.crosstalkFloorDb.value);
    const usesDedicatedMt44TapeStage = machineId === 'yamaha-mt44';
    const recordTapeEqOverrideMicroseconds = machineId === 'clarion-5500' || machineId === 'fostex-x15' || machineId === 'cutec-mr402'
        ? 70
        : undefined;
    const fixedRecordSpeedRatio = machineId === 'fostex-x15' ? 0.5 : 1;
    return {
        machineId,
        displayName: cfg.identity.displayName,
        shortName: cfg.identity.shortName,
        releaseYear: cfg.identity.releaseYear,
        signalArchitecture,
        defaultFormatSpec: cfg.cassette.defaultFormatSpec,
        supportedFormats: cfg.cassette.supportedFormats,
        supportedLengths: cfg.cassette.supportedLengths,
        defaultLengthCode: cfg.cassette.defaultLengthCode,
        recommendedFormulations: cfg.cassette.recommendedFormulations,
        tapeGeometry,
        headGeometry,
        nominalSpeedIps: cfg.tapeSpeed.nominalSpeedIps,
        nominalSpeedCmPerSec: cfg.tapeSpeed.nominalSpeedCmPerSec,
        nominalSpeedMetersPerSec: cfg.tapeSpeed.nominalSpeedMetersPerSec,
        supportedSpeedsIps: headGeometry.supportedSpeedsIps,
        hasDualTapeSpeed: Boolean(cfg.controls.hasDualTapeSpeed),
        hasSecondaryStereoDeck: Boolean(cfg.controls.hasSecondaryStereoDeck),
        crosstalkFloorDb,
        crosstalkLinearGain: (0, HeadStage_1.crosstalkDbToLinearGain)(crosstalkFloorDb),
        tapeEqMicroseconds: cfg.heads.tapeEqMicroseconds.value,
        recordTapeEqOverrideMicroseconds,
        eraseToRecGapMeters: cfg.heads.eraseToRecGapMeters.value,
        headModelId,
        recordHeadPlacement,
        usesDedicatedMt44TapeStage,
        fixedRecordSpeedRatio,
        noiseReduction: cfg.noiseReduction,
        defaultRecordNrSystem: resolveDefaultRecordNrForMachine(cfg),
    };
}
function validateMachineTapeContract(cfg) {
    const contract = resolveMachineTapeContract(cfg);
    const violations = [];
    if (cfg.heads.crosstalkFloorDb.value > 0) {
        violations.push(`heads.crosstalkFloorDb debe usar convención <= 0 dB (actual: ${cfg.heads.crosstalkFloorDb.value}).`);
    }
    const speedFromTransport = cfg.transport.nominalSpeedCmPerSec.value / 100;
    if (Math.abs(speedFromTransport - cfg.tapeSpeed.nominalSpeedMetersPerSec) > 0.001) {
        violations.push(`Velocidad inconsistente entre transport (${speedFromTransport}) y tapeSpeed (${cfg.tapeSpeed.nominalSpeedMetersPerSec}).`);
    }
    if (!cfg.cassette.supportedFormats.includes(cfg.cassette.defaultFormatSpec.formatId)) {
        violations.push(`defaultFormatSpec "${cfg.cassette.defaultFormatSpec.formatId}" no figura en cassette.supportedFormats.`);
    }
    if (!cfg.cassette.supportedLengths.includes(cfg.cassette.defaultLengthCode)) {
        violations.push(`defaultLengthCode "${cfg.cassette.defaultLengthCode}" no figura en cassette.supportedLengths.`);
    }
    if (cfg.capabilities.channelCount !== cfg.controls.channelCount) {
        violations.push(`capabilities.channelCount (${cfg.capabilities.channelCount}) difiere de controls.channelCount (${cfg.controls.channelCount}).`);
    }
    if (cfg.capabilities.trackCount !== cfg.controls.trackCount) {
        violations.push(`capabilities.trackCount (${cfg.capabilities.trackCount}) difiere de controls.trackCount (${cfg.controls.trackCount}).`);
    }
    if (contract.headGeometry.pickupTracks.length !== contract.signalArchitecture.recorderTracks) {
        violations.push(`headGeometry.pickupTracks (${contract.headGeometry.pickupTracks.length}) difiere de signalArchitecture.recorderTracks (${contract.signalArchitecture.recorderTracks}).`);
    }
    if (cfg.cassette.recommendedFormulations.length === 0) {
        violations.push('cassette.recommendedFormulations no puede estar vacío.');
    }
    return {
        valid: violations.length === 0,
        machineId: contract.machineId,
        violations,
    };
}
function createRecordHeadStageForContract(sampleRate, cfg, headModelId) {
    switch (headModelId) {
        case 'teac-144':
            return new Teac144Head60574550_1.Teac144RecordHeadStage(sampleRate, buildTeac144HeadStageParams(cfg));
        case 'tascam-244':
            return new Tascam244Head5600064600_1.Tascam244RecordHeadStage(sampleRate, buildTascam244HeadStageParams(cfg));
        case 'fostex-250':
            return new Fostex250HeadStage_1.Fostex250RecordHeadStage(sampleRate, buildFostex250HeadStageParams(cfg));
        case 'yamaha-mt44':
            return new YamahaMt44HeadStage_1.YamahaMt44RecordHeadStage(sampleRate, buildYamahaMt44HeadStageParams(cfg));
        case 'cutec-mr402':
            return new CutecMr402HeadStage_1.CutecMr402RecordHeadStage(sampleRate, buildCutecMr402HeadStageParams(cfg));
        case 'clarion-5500':
            return new ClarionXd5500HeadStage_1.ClarionXd5500RecordHeadStage(sampleRate, buildClarionXd5500HeadStageParams(cfg));
        case 'generic':
        default:
            return null;
    }
}
/**
 * Creates a unified, per-track tape record print channel (head + magnetic tape stage)
 * strictly matching each model's physical signal order and calibration.
 */
function createMachineTapePrintChannel(sampleRate, cfg, trackIndex, profile) {
    const contract = resolveMachineTapeContract(cfg);
    const biasOffset = profile.biasOffset ?? 0.5;
    const coercivityRetention = profile.coercivityRetention ?? 1.0;
    const calTrimDb = profile.calibrationTrimDb;
    const mtTape = contract.usesDedicatedMt44TapeStage
        ? new Mt44MagneticTapeProcessor_1.Mt44MagneticTapeChannel(sampleRate, trackIndex)
        : null;
    if (mtTape) {
        if (calTrimDb !== undefined) {
            mtTape.configureCassetteProfile(profile.formulationId, biasOffset, coercivityRetention, calTrimDb);
        }
        else {
            mtTape.configureCassetteProfile(profile.formulationId, biasOffset, coercivityRetention);
        }
    }
    const tapeStage = contract.usesDedicatedMt44TapeStage
        ? null
        : new MagneticTapeStage_1.MagneticTapeStage(sampleRate, cfg.tapeStage, trackIndex);
    if (tapeStage) {
        if (calTrimDb !== undefined) {
            tapeStage.configure(profile.formulationId, biasOffset, coercivityRetention, contract.recordTapeEqOverrideMicroseconds, calTrimDb);
        }
        else {
            tapeStage.configure(profile.formulationId, biasOffset, coercivityRetention, contract.recordTapeEqOverrideMicroseconds);
        }
        if (contract.fixedRecordSpeedRatio !== 1) {
            tapeStage.setTapeSpeedRatio(contract.fixedRecordSpeedRatio);
        }
    }
    const recHead = createRecordHeadStageForContract(sampleRate, cfg, contract.headModelId);
    const preTapeHead = contract.recordHeadPlacement === 'pre-tape' ? recHead : null;
    const postTapeHead = contract.recordHeadPlacement === 'post-tape' ? recHead : null;
    const processSample = (encodedSample) => {
        const recTransfer = preTapeHead ? preTapeHead.processRecordSample(encodedSample) : encodedSample;
        const magnetized = mtTape
            ? mtTape.processRecordSample(recTransfer, false)
            : tapeStage.processRecordSample(recTransfer);
        return postTapeHead ? postTapeHead.processRecordSample(magnetized) : magnetized;
    };
    const processBlockWithEncoder = (src, dst, length, encoder, inputScale) => {
        if (encoder?.processBlock) {
            encoder.processBlock(src, dst, length, inputScale);
            if (mtTape) {
                mtTape.processRecordBlock(dst, dst, length, false, 1);
                postTapeHead?.processRecordBlockInPlace(dst, length);
            }
            else {
                preTapeHead?.processRecordBlockInPlace(dst, length);
                tapeStage.processRecordBlock(dst, dst, length, 1);
                postTapeHead?.processRecordBlockInPlace(dst, length);
            }
            return;
        }
        if (!encoder) {
            if (mtTape) {
                mtTape.processRecordBlock(src, dst, length, false, inputScale);
                postTapeHead?.processRecordBlockInPlace(dst, length);
            }
            else if (preTapeHead?.processRecordBlock) {
                preTapeHead.processRecordBlock(src, dst, length);
                tapeStage.processRecordBlock(dst, dst, length, inputScale);
            }
            else {
                tapeStage.processRecordBlock(src, dst, length, inputScale);
                postTapeHead?.processRecordBlockInPlace(dst, length);
            }
            return;
        }
        for (let i = 0; i < length; i++) {
            const encoded = encoder.processSample(src[i] * inputScale);
            dst[i] = processSample(encoded);
        }
    };
    return {
        contract,
        processSample,
        processBlockWithEncoder,
    };
}
