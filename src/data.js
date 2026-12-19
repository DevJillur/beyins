const fs = require('fs');
const path = require('path');
const DATA = path.join(__dirname, '../content/site.json');
function read() { return JSON.parse(fs.readFileSync(DATA, 'utf8')); }
function write(data) { const temp = DATA + '.tmp'; fs.writeFileSync(temp, JSON.stringify(data, null, 2) + '\n'); fs.renameSync(temp, DATA); }
module.exports = {read, write};
