const fs=require('fs'),path=require('path');
process.chdir(__dirname);
const read=n=>fs.readFileSync('src/'+n,'utf8');
const css=read('style.css')+'\n'+read('panels.css');
const script=['catalog','expansion','storage','laptops','engine','icons','app','library','market','jdrank','prices','actions'].map(k=>read(k+'.js')).join('\n');
new Function(script);
const png=fs.readFileSync('src/assets/hardware.png').toString('base64');
let html=read('index.html').replace('/*SCRIPT*/',()=>script).replace('/*STYLE*/',()=>css.replace('/*ART*/',png));
fs.writeFileSync('搭机派网页版.html',html);
