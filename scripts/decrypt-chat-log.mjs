// Local-only JWE decoder. Never deploy the decryption private key to Render.
import {createPrivateKey, privateDecrypt, createDecipheriv, constants} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

export function decryptLog(encrypted, pem, passphrase) {
  if (encrypted.length > 256 * 1024) throw new Error('size');
  const parts = encrypted.trim().split('.');
  if (parts.length !== 5 || parts.some(p => !/^[A-Za-z0-9_-]+$/.test(p))) throw new Error('format');
  const [protectedHeader, wrapped, ivText, ciphertext, tagText] = parts;
  const header = JSON.parse(Buffer.from(protectedHeader, 'base64url').toString('utf8'));
  if (header.alg !== 'RSA-OAEP-256' || header.enc !== 'A256GCM' || header.cty !== 'application/json'
    || !/^[A-Za-z0-9_-]{1,80}$/.test(header.kid || '') || Object.keys(header).some(k => !['alg','enc','cty','kid'].includes(k))) throw new Error('header');
  const key = createPrivateKey({key: pem, passphrase});
  if (key.asymmetricKeyType !== 'rsa' || key.asymmetricKeyDetails.modulusLength < 2048) throw new Error('key');
  const cek = privateDecrypt({key, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256'}, Buffer.from(wrapped, 'base64url'));
  try {
    const iv = Buffer.from(ivText, 'base64url'), tag = Buffer.from(tagText, 'base64url');
    if (cek.length !== 32 || iv.length !== 12 || tag.length !== 16) throw new Error('length');
    const decipher = createDecipheriv('aes-256-gcm', cek, iv, {authTagLength: 16});
    decipher.setAAD(Buffer.from(protectedHeader, 'ascii'));
    decipher.setAuthTag(tag);
    const text = Buffer.concat([decipher.update(Buffer.from(ciphertext, 'base64url')), decipher.final()]);
    try {
      const data = JSON.parse(text.toString('utf8'));
      if (data.schema_version !== 1) throw new Error('version');
      return data;
    } finally { text.fill(0); }
  } finally { cek.fill(0); }
}

async function password() {
  if (process.env.LOG_PRIVATE_KEY_PASSPHRASE) return process.env.LOG_PRIVATE_KEY_PASSPHRASE;
  if (!process.stdin.isTTY) throw new Error('interactive passphrase required');
  process.stderr.write('秘密鍵のパスフレーズ（表示されません）: ');
  return new Promise((resolve, reject) => {
    let value = '';
    process.stdin.setRawMode(true); process.stdin.resume(); process.stdin.setEncoding('utf8');
    const done = (err) => {
      process.stdin.setRawMode(false); process.stdin.pause(); process.stdin.off('data', input);
      process.stderr.write('\n');
      if (err) reject(err); else resolve(value);
    };
    const input = chunk => {
      for (const char of chunk) {
        if (char === '\u0003') return done(new Error('cancelled'));
        if (char === '\r' || char === '\n') return done();
        if (char === '\u007f' || char === '\b') value = value.slice(0, -1);
        else value += char;
      }
    };
    process.stdin.on('data', input);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [keyPath, inputPath, outputPath, ...extra] = process.argv.slice(2);
    if (!keyPath || !inputPath || !outputPath || extra.length) throw new Error('arguments');
    const pem = readFileSync(keyPath);
    const passphrase = pem.includes('ENCRYPTED') ? await password() : undefined;
    const data = decryptLog(readFileSync(inputPath, 'utf8'), pem, passphrase);
    writeFileSync(outputPath, JSON.stringify(data, null, 2) + '\n', {flag: 'wx', mode: 0o600});
    process.stderr.write('復号して指定ファイルへ保存しました。平文の保管と削除を管理してください。\n');
  } catch {
    process.stderr.write('復号できませんでした。鍵・パスフレーズ・入力ファイル・出力先を確認してください（既存ファイルは上書きしません）。\n使い方: node scripts/decrypt-chat-log.mjs 秘密鍵.pem ログ.jwe 出力.json\n');
    process.exitCode = 1;
  }
}
