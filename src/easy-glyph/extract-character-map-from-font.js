/**
 * Gutenberg-compatible glyph extractor for TTF / OTF / WOFF / WOFF2.
 * Works entirely in the browser (no Node built-ins).
 *
 */

import { decompressWoff2 } from './woff2-decompressor.js';


// ---------- Helpers ----------
function readTag(buf, offset) {
    return String.fromCharCode(
        buf[offset],
        buf[offset + 1],
        buf[offset + 2],
        buf[offset + 3]
    );
}
function readUInt32BE(buf, off) {
    return (buf[off] << 24) | (buf[off + 1] << 16) | (buf[off + 2] << 8) | buf[off + 3];
}
function readUInt16BE(buf, off) {
    return (buf[off] << 8) | buf[off + 1];
}
function readInt16BE(buf, off) {
    const val = (buf[off] << 8) | buf[off + 1];
    return val & 0x8000 ? val - 0x10000 : val;
}

// ---------- Type Detection ----------
function detectFontType(buffer) {
    if (buffer.length < 4) return 'unknown';
    const sig = readTag(buffer, 0);
    if (sig === 'wOFF') return 'woff';
    if (sig === 'wOF2') return 'woff2';
    const head = readUInt32BE(buffer, 0);
    if (head === 0x00010000 || sig === 'OTTO') return 'sfnt';
    return 'unknown';
}

// ---------- WOFF → SFNT Reconstruction ----------
function reconstructSfntFromWoff(buffer) {
    if (readTag(buffer, 0) !== 'wOFF') throw new Error('Not a WOFF file');
    const flavor = readUInt32BE(buffer, 4);
    const numTables = readUInt16BE(buffer, 12);

    const tableDirOffset = 44;
    const entries = [];
    for (let i = 0; i < numTables; i++) {
        const eoff = tableDirOffset + i * 20;
        const tag = readTag(buffer, eoff);
        const compLen = readUInt32BE(buffer, eoff + 4);
        const origLen = readUInt32BE(buffer, eoff + 8);
        const checksum = readUInt32BE(buffer, eoff + 12);
        const offset = readUInt32BE(buffer, eoff + 16);
        entries.push({ tag, compLen, origLen, checksum, offset });
    }

    const tables = {};
    for (const e of entries) {
        const slice = buffer.slice(e.offset, e.offset + e.compLen);
        let data;
        if (e.compLen !== e.origLen) {
            data = pako.inflate(slice);
            if (data.length !== e.origLen) {
                // pad or trim
                if (data.length > e.origLen) data = data.slice(0, e.origLen);
                else {
                    const pad = new Uint8Array(e.origLen - data.length);
                    const joined = new Uint8Array(e.origLen);
                    joined.set(data);
                    joined.set(pad, data.length);
                    data = joined;
                }
            }
        } else {
            data = slice;
        }
        tables[e.tag] = { data, checksum: e.checksum };
    }

    const num = numTables;
    const maxPow2 = Math.pow(2, Math.floor(Math.log2(num)));
    const searchRange = maxPow2 * 16;
    const entrySelector = Math.floor(Math.log2(maxPow2));
    const rangeShift = num * 16 - searchRange;

    const header = new Uint8Array(12);
    const dvHead = new DataView(header.buffer);
    dvHead.setUint32(0, flavor);
    dvHead.setUint16(4, num);
    dvHead.setUint16(6, searchRange);
    dvHead.setUint16(8, entrySelector);
    dvHead.setUint16(10, rangeShift);

    const records = new Uint8Array(num * 16);
    let dataOffset = 12 + records.length;
    const align4 = n => (n + 3) & ~3;

    const dataParts = [];
    entries.forEach((e, i) => {
        const recOff = i * 16;
        for (let j = 0; j < 4; j++) records[recOff + j] = e.tag.charCodeAt(j);
        const dv = new DataView(records.buffer);
        dv.setUint32(recOff + 4, tables[e.tag]?.checksum || 0);
        dv.setUint32(recOff + 8, dataOffset);
        const dat = tables[e.tag]?.data || new Uint8Array(0);
        dv.setUint32(recOff + 12, dat.length);
        dataParts.push({ offset: dataOffset, data: dat });
        dataOffset += align4(dat.length);
    });

    const sfntBuf = new Uint8Array(dataOffset);
    sfntBuf.set(header, 0);
    sfntBuf.set(records, 12);
    dataParts.forEach(td => {
        sfntBuf.set(td.data, td.offset);
    });
    return sfntBuf;
}

// ---------- Universal SFNT Loader ----------
async function getSfntBuffer(buffer) {
    const kind = detectFontType(buffer);
    if (kind === 'sfnt') {
        return buffer;
    } else if (kind === 'woff') {
        return reconstructSfntFromWoff(buffer);
    } else if (kind === 'woff2') {
        const decompressed = await decompressWoff2(buffer);
        return decompressed instanceof Uint8Array
        ? decompressed
        : new Uint8Array(decompressed);
    } else {
        throw new Error('Unsupported font format');
    }
}

// ---------- cmap Extraction ----------
function extractCmapFromSfnt(buffer) {
    const numTables = readUInt16BE(buffer, 4);
    let cmapOffset = null;
    let cmapLength = 0;

    for (let i = 0; i < numTables; i++) {
        const rec = 12 + i * 16;
        const tag = readTag(buffer, rec);
        if (tag === 'cmap') {
            cmapOffset = readUInt32BE(buffer, rec + 8);
            cmapLength = readUInt32BE(buffer, rec + 12);
            break;
        }
    }
    if (cmapOffset === null) throw new Error('No cmap table found');

    const numSub = readUInt16BE(buffer, cmapOffset + 2);
    let chosenOffset = null;
    let chosenFormat = null;

    for (let i = 0; i < numSub; i++) {
        const eoff = cmapOffset + 4 + i * 8;
        const pid = readUInt16BE(buffer, eoff);
        const eid = readUInt16BE(buffer, eoff + 2);
        const subRel = readUInt32BE(buffer, eoff + 4);
        const subAbs = cmapOffset + subRel;
        const fmt = readUInt16BE(buffer, subAbs);

        if (pid === 3 && (eid === 10)) {
            chosenOffset = subAbs;
            chosenFormat = fmt;
            break;
        }
        if (!chosenOffset && pid === 0) {
            chosenOffset = subAbs;
            chosenFormat = fmt;
        }
        if (!chosenOffset && pid === 3 && eid === 1) {
            chosenOffset = subAbs;
            chosenFormat = fmt;
        }
    }
    if (!chosenOffset) {
        const firstEntry = cmapOffset + 4;
        const subRel = readUInt32BE(buffer, firstEntry + 4);
        chosenOffset = cmapOffset + subRel;
        chosenFormat = readUInt16BE(buffer, chosenOffset);
    }

    const glyphMap = {};
    const fmt = chosenFormat;

    if (fmt === 0) {
        for (let i = 0; i < 256; i++) {
            const gid = buffer[chosenOffset + 6 + i];
            if (gid !== 0) glyphMap[i] = gid;
        }
    } else if (fmt === 4) {
        const segCountX2 = readUInt16BE(buffer, chosenOffset + 6);
        const segCount = segCountX2 / 2;
        const endOff = chosenOffset + 14;
        const startOff = endOff + 2 + segCount * 2;
        const idDelOff = startOff + segCount * 2;
        const idRangeOffOff = idDelOff + segCount * 2;

        for (let i = 0; i < segCount; i++) {
            const endC = readUInt16BE(buffer, endOff + i * 2);
            const startC = readUInt16BE(buffer, startOff + i * 2);
            const idDelta = readInt16BE(buffer, idDelOff + i * 2);
            const idRangeOfs = readUInt16BE(buffer, idRangeOffOff + i * 2);

            for (let c = startC; c <= endC; c++) {
                if (idRangeOfs === 0) {
                    const gid = (c + idDelta) & 0xffff;
                    if (gid !== 0) glyphMap[c] = gid;
                } else {
                    const addr =
                        idRangeOffOff + i * 2 + idRangeOfs + (c - startC) * 2;
                    if (addr + 1 < buffer.length) {
                        const g = readUInt16BE(buffer, addr);
                        if (g !== 0) {
                            const gid = (g + idDelta) & 0xffff;
                            if (gid !== 0) glyphMap[c] = gid;
                        }
                    }
                }
            }
        }
    } else if (fmt === 12) {
        const nGroups = readUInt32BE(buffer, chosenOffset + 12);
        let goff = chosenOffset + 16;
        for (let i = 0; i < nGroups; i++) {
            const startC = readUInt32BE(buffer, goff + i * 12 + 0);
            const endC = readUInt32BE(buffer, goff + i * 12 + 4);
            const startG = readUInt32BE(buffer, goff + i * 12 + 8);
            for (let c = startC; c <= endC; c++) {
                glyphMap[c] = startG + (c - startC);
            }
        }
    } else {
        throw new Error(`Unsupported cmap format: ${fmt}`);
    }

    return glyphMap;
}

// ---------- Public API ----------
export async function extractCharacterMapFromFont(fontUrl) {
    const response = await fetch(fontUrl);
    const arrayBuffer = await response.arrayBuffer();
    const uint8 = new Uint8Array(arrayBuffer);
    const sfntBuffer = await getSfntBuffer(uint8);
    
    const cmap = extractCmapFromSfnt(sfntBuffer);
    return cmap || {};
}
