// Uso: node testar_magias.js [caminho do index.html]
const assert=require('assert'),html=require('fs').readFileSync(process.argv[2]||__dirname+'/index.html','utf8');
const bloco=html.split('// ===== MAGIAS: INICIO =====')[1].split('// ===== MAGIAS: FIM =====')[0];
const x=new Function(bloco+';return{MAGIAS,ERROS_MAGIAS,LISTAS,registrarMagia,consultarMagias,niveisDe,pendentes}')();
const nomes=l=>l.map(m=>m.nome),todas=x.consultarMagias();
assert.deepStrictEqual(x.ERROS_MAGIAS,[]);
assert.strictEqual(new Set(nomes(todas)).size,todas.length);
// cada item das listas aparece no filtro da sua classe e nível, e nada além
for(const[c,niveis]of Object.entries(x.LISTAS))niveis.forEach((l,n)=>assert.deepStrictEqual(nomes(x.consultarMagias({classe:c,nivel:n})).sort(),l?l.split(';').sort():[]));
assert.deepStrictEqual(Object.keys(x.MAGIAS.get('detectar magia').classes).sort(),['Bardo','Clérigo','Druida','Feiticeiro','Mago','Paladino','Patrulheiro']);
assert.strictEqual(x.MAGIAS.get('despertar').classes.Mago,1);
assert.strictEqual(x.MAGIAS.get('despertar').classes.Bardo,5);
assert.deepStrictEqual(x.consultarMagias({classe:'Paladino',nivel:0}),[]);
assert.deepStrictEqual(x.consultarMagias({classe:'Guerreiro'}),[]);
assert.strictEqual(x.registrarMagia('Luz','Mago',0),false);
assert.strictEqual(x.registrarMagia('LUZ','Druida',0),false);
assert.strictEqual(x.consultarMagias().length,todas.length);
console.log('OK. Magias únicas:',todas.length);
console.log('Por classe:',Object.keys(x.LISTAS).map(c=>c+' '+x.consultarMagias({classe:c}).length).join(', '));
console.log('Nível diferente entre classes:');
for(const m of todas)if(x.niveisDe(m).length>1)console.log(' -',m.nome+':',Object.entries(m.classes).map(([c,n])=>c+' '+n).join(', '));
console.log('Com regra parcial no jogo:',todas.filter(m=>m.noJogo).map(m=>m.nome).join(', '));
