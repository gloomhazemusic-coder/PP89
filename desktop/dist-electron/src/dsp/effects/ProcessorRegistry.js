"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.universalProcessorRegistry = exports.DspProcessorRegistry = exports.LINEAR_VECTORIZABLE_PROCESSOR_TYPES = void 0;
exports.isLinearVectorizableProcessorType = isLinearVectorizableProcessorType;
exports.isProcessorEffectivelyBypassed = isProcessorEffectivelyBypassed;
exports.clampProcessorParam = clampProcessorParam;
exports.hashProcessorSlotKey = hashProcessorSlotKey;
exports.LINEAR_VECTORIZABLE_PROCESSOR_TYPES = new Set([
    'hpf-80hz',
    'warm-tilt',
    'parametric-bus-eq',
    'console-3band-eq',
]);
function isLinearVectorizableProcessorType(type) {
    return exports.LINEAR_VECTORIZABLE_PROCESSOR_TYPES.has(type);
}
function isProcessorEffectivelyBypassed(bypassed, type, cachedMix, targetMix, parallelWetOnly, latencySamples) {
    return (bypassed ||
        type === 'bypass' ||
        (cachedMix <= 0 && targetMix <= 0 && !parallelWetOnly && latencySamples === 0));
}
function clampProcessorParam(params, key, min, max, fallback) {
    const v = params[key];
    if (typeof v !== 'number' || !Number.isFinite(v))
        return fallback;
    return Math.max(min, Math.min(max, v));
}
function hashProcessorSlotKey(slotKey) {
    let h = 2166136261;
    for (let i = 0; i < slotKey.length; i++) {
        h ^= slotKey.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0 || 1;
}
class DspProcessorRegistry {
    plugins = new Map();
    orderedTypes = [];
    hiddenTypes = new Set();
    register(plugin, hidden = false) {
        const typeId = plugin.descriptor.type;
        if (hidden) {
            this.hiddenTypes.add(typeId);
        }
        else {
            this.hiddenTypes.delete(typeId);
            if (!this.orderedTypes.includes(typeId)) {
                this.orderedTypes.push(typeId);
            }
        }
        this.plugins.set(typeId, plugin);
    }
    has(typeId) {
        return this.plugins.has(typeId);
    }
    isHidden(typeId) {
        return this.hiddenTypes.has(typeId);
    }
    listAllTypes(includeHidden = false) {
        if (!includeHidden) {
            return [...this.orderedTypes];
        }
        return Array.from(this.plugins.keys());
    }
    listDescriptors() {
        return this.orderedTypes
            .map((t) => this.plugins.get(t)?.descriptor)
            .filter((d) => Boolean(d));
    }
    getDescriptor(typeId) {
        return (this.plugins.get(typeId)?.descriptor ??
            this.plugins.get('bypass')?.descriptor ?? {
            type: 'bypass',
            name: 'Bypass (Directo)',
            category: 'utility',
            description: 'Paso directo sin alteración de señal.',
            stereoCapable: true,
            params: [],
        });
    }
    isCompatibleWithFormat(typeOrDescriptor, format) {
        const desc = typeof typeOrDescriptor === 'string'
            ? this.getDescriptor(typeOrDescriptor)
            : typeOrDescriptor;
        const compat = desc.channelCompatibility ?? (desc.stereoCapable ? 'mono-and-stereo' : 'mono-only');
        if (format === 'mono') {
            return compat === 'mono-and-stereo' || compat === 'mono-only';
        }
        return compat === 'mono-and-stereo' || compat === 'stereo-only';
    }
    listDescriptorsByFormat(format) {
        return this.listDescriptors().filter((desc) => this.isCompatibleWithFormat(desc, format));
    }
    getDefaultParams(typeId) {
        const desc = this.getDescriptor(typeId);
        const out = {};
        for (let i = 0; i < desc.params.length; i++) {
            out[desc.params[i].key] = desc.params[i].defaultValue;
        }
        return out;
    }
    getDefaultParamsForRoute(typeId, routeKind) {
        const params = this.getDefaultParams(typeId);
        if (routeKind === 'parallel-fx' && 'mix' in params) {
            params.mix = 1.0;
        }
        return params;
    }
    create(typeId, sampleRate, params) {
        const plugin = this.plugins.get(typeId) ?? this.plugins.get('bypass');
        if (!plugin) {
            throw new Error(`No DSP processor plugin registered for "${typeId}".`);
        }
        return plugin.createInstance(sampleRate, params);
    }
}
exports.DspProcessorRegistry = DspProcessorRegistry;
exports.universalProcessorRegistry = new DspProcessorRegistry();
