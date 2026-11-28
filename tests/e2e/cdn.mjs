// テスト環境では cdnjs に接続できないことがあるので、node_modules の同じファイルを返す
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
export async function routeCdn(page) {
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/**', r => {
    const rel = r.request().url().split('/5.65.16/')[1].replace('.min.', '.');
    const file = path.join(root, 'node_modules/codemirror', rel.startsWith('codemirror.') ? 'lib/' + rel : rel);
    if (!fs.existsSync(file)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ contentType: file.endsWith('.css') ? 'text/css' : 'text/javascript', body: fs.readFileSync(file) });
  });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
}
