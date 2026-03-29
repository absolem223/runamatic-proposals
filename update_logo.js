const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, 'app.js');
const logoPath = path.join(__dirname, 'logo_brain.png');

if (!fs.existsSync(logoPath)) {
    console.error('Logo file not found!');
    process.exit(1);
}

let appJs = fs.readFileSync(appJsPath, 'utf8');
const logoData = fs.readFileSync(logoPath);
const logoBase64 = `data:image/png;base64,${logoData.toString('base64')}`;

// regex to find the LOGO_BASE64 definition. 
// it starts with const LOGO_BASE64 = "data:image/png;base64,
const regex = /const LOGO_BASE64 = "data:image\/png;base64,[^"]+";/;
const newDefinition = `const LOGO_BASE64 = "${logoBase64}";`;

if (regex.test(appJs)) {
    const newAppJs = appJs.replace(regex, newDefinition);
    fs.writeFileSync(appJsPath, newAppJs);
    console.log('Successfully updated logo in app.js with NEW PNG data');
} else {
    // try a simpler check if the previous string was different
    console.error('Could not find LOGO_BASE64 definition in app.js');
    process.exit(1);
}
