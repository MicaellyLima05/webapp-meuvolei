// Uso: npm run icons -- caminho/da/sua-imagem.png   (PNG/JPG/SVG, de preferência quadrada, 512px+)
import sharp from 'sharp';
const src = process.argv[2] || 'public/icon-source.png';
const BG = '#0b2bd6', CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };
async function make(nome, size, pad, chapado) {
  const fundo = chapado ? BG : CLEAR, inner = size - 2 * pad;
  const img = await sharp(src).resize(inner, inner, { fit: 'contain', background: fundo }).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: fundo } })
    .composite([{ input: img, top: pad, left: pad }]).png().toFile(`public/${nome}`);
  console.log('ok', nome);
}
await make('icon-192.png', 192, 0, false);
await make('icon-512.png', 512, 0, false);
await make('icon-maskable-512.png', 512, 64, true); // margem de segurança para ícone adaptativo do Android
await make('apple-touch-icon.png', 180, 0, true);    // iOS não aceita transparência
await make('favicon-32.png', 32, 0, false);
