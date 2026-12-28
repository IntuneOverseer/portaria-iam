const fs = require('fs');
const font = (name, f) => `@font-face{font-family:'${name}';src:url(data:font/woff2;base64,${fs.readFileSync(__dirname + '/src/fonts/' + f + '.woff2').toString('base64')}) format('woff2');font-weight:100 900;font-display:swap}\n`;
const read = f => fs.readFileSync(f, 'utf8');
fs.mkdirSync('dist', { recursive: true });
const html = read('src/app.html').replace('</style>', () => font('GroteskV','space-grotesk') + font('InterV','inter') + font('FraunV','fraunces') + read('src/fx.css') + '</style>').replace('/*ENGINE*/', () => read('src/engine.js')).replace('/*KC*/', () => read('src/kc.js')).replace('/*UI*/', () => read('src/scene.js') + read('src/sobre.js') + read('src/en.js') + read('src/juice.js') + read('src/guide.js') + read('src/mapa.js') + read('src/ui.js') + read('src/locks.js') + read('src/kc-ui.js') + read('src/rel.js'));
fs.writeFileSync('dist/portaria-iam-v0.11.2.html', html.replace('/*FACE*/', () => 'data:image/jpeg;base64,' + fs.readFileSync(__dirname + '/src/img/analista.jpg').toString('base64')));
