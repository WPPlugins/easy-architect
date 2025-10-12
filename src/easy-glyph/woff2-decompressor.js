/**
 * Minimal browser WOFF2 → SFNT decompressor via WebAssembly.
 * Works fully client-side, no Node built-ins, perfect for Gutenberg.
 *
 * You must have:  src/easy-glyph/woff2_decompress.wasm
 * (copied to build/ by CopyWebpackPlugin)
 */

let woff2DecompressModule = null;

async function loadModule() {
    const createWoff2Module = (await import('./woff2_decompress.js')).default;
    woff2DecompressModule = await createWoff2Module();
    return woff2DecompressModule;
}

/**
 * Decompress a WOFF2 font to raw SFNT (TTF/OTF) bytes.
 * @param {Uint8Array} input - The WOFF2 font binary.
 * @returns {Promise<Uint8Array>} - The decompressed SFNT data.
 */
export async function decompressWoff2(input) {
    const Module = woff2DecompressModule || await loadModule();
    const { HEAPU8, _malloc, _free, _woff2_decompress } = Module;

    const inPtr = _malloc(input.length);
    HEAPU8.set(input, inPtr);

    const outLen = input.length * 4;
    const outPtr = _malloc(outLen);

    const resultLen = _woff2_decompress(inPtr, input.length, outPtr, outLen);

    if (resultLen <= 0) {
        _free(inPtr);
        _free(outPtr);
        throw new Error('WOFF2 decompression failed');
    }

    const sfnt = HEAPU8.slice(outPtr, outPtr + resultLen);

    _free(inPtr);
    _free(outPtr);

    return sfnt;
}