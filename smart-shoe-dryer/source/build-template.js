// Rebuilds template.vue from the fragments + base/extra/phase3 CSS.
// Usage: node build-template.js
const fs = require('fs')
const path = require('path')
const dir = __dirname
const read = f => fs.readFileSync(path.join(dir, f), 'utf8')

const out = read('template.part1.html') + '\n' +
  read('template.part2.html') + '\n\n' +
  read('template.part3.js') + '\n\n' +
  '<style>' + read('base.css') + '\n' + read('extra.css') + '\n' + read('phase3.css') + '\n' + read('layout.css') + '\n' + read('polish.css') + '\n</style>\n'

fs.writeFileSync(path.join(dir, 'template.vue'), out)
console.log('template.vue built:', out.length, 'chars')