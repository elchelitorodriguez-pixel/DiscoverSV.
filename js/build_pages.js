const fs = require('fs');
const buscar = fs.readFileSync('c:/Users/Usuario/Documents/proyectodpw/pages/buscar.html', 'utf8');
const ciudades = fs.readFileSync('c:/Users/Usuario/Documents/proyectodpw/pages/ciudades.html', 'utf8');

const match = buscar.match(/const allDestinos = \[([\s\S]*?)\];/);
if (!match) process.exit(1);

eval('var data = [' + match[1] + '];');

const categories = {
  'playas': { emoji: '🌊', title: 'Playas', subtitle: 'Arena volcánica y las mejores olas del Pacífico.', keyword: 'Playas', filterSubcats: [{id:'surf', text:'🏄 Surf'}, {id:'familias', text:'👨‍👩‍👧‍👦 Familiar'}, {id:'tranquila', text:'🌅 Tranquila'}] },
  'montanas': { emoji: '🌋', title: 'Montañas y Volcanes', subtitle: 'Aventuras en las alturas, clima fresco y vistas increíbles.', keyword: 'Montañas', filterSubcats: [{id:'volcan', text:'🌋 Volcán'}, {id:'bosque', text:'🌲 Bosque'}, {id:'frio', text:'❄️ Frío'}] },
  'naturaleza': { emoji: '🌿', title: 'Naturaleza', subtitle: 'Lagos cratéricos, manglares y cascadas escondidas.', keyword: 'Naturaleza', filterSubcats: [{id:'lago', text:'💧 Lagos'}, {id:'cascada', text:'💦 Cascadas'}, {id:'fauna', text:'🦋 Fauna'}] },
  'cultura': { emoji: '🎭', title: 'Cultura', subtitle: 'Pueblos vivos, ruinas mayas y tradiciones.', keyword: 'Cultura', filterSubcats: [{id:'maya', text:'🏛️ Ruinas Mayas'}, {id:'pueblo', text:'🏘️ Pueblos'}, {id:'arte', text:'🎨 Arte'}] }
};

for (const [file, info] of Object.entries(categories)) {
  const filtered = data.filter(d => d.categoria === info.keyword);
  let html = ciudades.replace(/Ciudades de <em>El Salvador<\/em>/, info.title + ' de <em>El Salvador</em>')
                     .replace(/<span class="eyebrow">.*?<\/span>/, `<span class="eyebrow">${info.emoji} ${info.keyword}</span>`)
                     .replace(/<p>Desde la bulliciosa capital.*?<\/p>/, `<p>${info.subtitle}</p>`)
                     .replace(/Ciudades — Discover SV/, info.title + ' — Discover SV');
  
  html = html.replace(/<div class="filter-bar" id="filterBar">[\s\S]*?<\/div>/, 
    `<div class="filter-bar" id="filterBar">\n      <button class="filter-btn active" data-filter="todos">Todos</button>\n      ` +
    info.filterSubcats.map(f => `<button class="filter-btn" data-filter="${f.id}">${f.text}</button>`).join('\n      ') +
    `\n    </div>`);
  
  const jsData = JSON.stringify(filtered, null, 2);
  html = html.replace(/const ciudades = \[[\s\S]*?\];/, `const ciudades = ${jsData};`);
  
  // Fix active nav link
  html = html.replace(/<li><a href="ciudades.html" class="active">Ciudades<\/a><\/li>/, '<li><a href="ciudades.html">Ciudades</a></li>');
  html = html.replace(new RegExp(`<li><a href="${file}.html">${info.keyword}<\/a><\/li>`), `<li><a href="${file}.html" class="active">${info.keyword}</a></li>`);
  
  fs.writeFileSync(`c:/Users/Usuario/Documents/proyectodpw/pages/${file}.html`, html);
}
