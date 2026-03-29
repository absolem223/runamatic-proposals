const fs = require('fs');
const path = require('path');

const pngPath = path.join(__dirname, 'logo_brain.png');
if (!fs.existsSync(pngPath)) {
    console.error('PNG not found');
    process.exit(1);
}

const pngData = fs.readFileSync(pngPath);
const icoPath = path.join(__dirname, 'logo_brain.ico');

// Basic ICO header and directory for 1 icon
const icoHeader = Buffer.alloc(6);
icoHeader.writeUInt16LE(0, 0); // Reserved
icoHeader.writeUInt16LE(1, 2); // Type: Icon (1)
icoHeader.writeUInt16LE(1, 4); // Count: 1 icon

// ICO Directory Entry
const icoDirEntry = Buffer.alloc(16);
icoDirEntry.writeUInt8(0, 0); // Width (0 means 256 for ICO)
icoDirEntry.writeUInt8(0, 1); // Height (0 means 256 for ICO)
icoDirEntry.writeUInt8(0, 2); // Color count (0 for >= 8bpp)
icoDirEntry.writeUInt8(0, 3); // Reserved
icoDirEntry.writeUInt16LE(1, 4); // Planes (1)
icoDirEntry.writeUInt16LE(32, 6); // Bits per Pixel (32)
icoDirEntry.writeUInt32LE(pngData.length, 8); // Image data size
icoDirEntry.writeUInt32LE(22, 12); // Offset to image data (header 6 bytes + dir entry 16 bytes)

const icoFileContent = Buffer.concat([icoHeader, icoDirEntry, pngData]);
fs.writeFileSync(icoPath, icoFileContent);
console.log('Successfully wrapped PNG into ICO');
