export function decodeHeartRate(value) {
    let pos = 0;
    const byte = () => { if (pos >= value.byteLength)
        throw new Error('Truncated HR measurement'); return value.getUint8(pos++); };
    const word = () => { if (pos + 2 > value.byteLength)
        throw new Error('Truncated HR measurement'); const n = value.getUint16(pos, true); pos += 2; return n; };
    const flags = byte();
    const bpm = flags & 1 ? word() : byte();
    const contact = flags & 4 ? Boolean(flags & 2) : null;
    const energyKj = flags & 8 ? word() : null;
    const rrMs = [];
    if (flags & 16) {
        if (pos === value.byteLength)
            throw new Error('Missing RR intervals');
        while (pos < value.byteLength)
            rrMs.push(word() * 1000 / 1024);
    }
    if (pos !== value.byteLength)
        throw new Error('Unexpected trailing bytes');
    return { bpm, rrMs, contact, energyKj };
}
