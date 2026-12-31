// Normaliza lo que se escribe para poder compararlo.

// letras de nombres extranjeros que no son una letra con tilde
const LETRAS = { ø: 'o', ð: 'd', ł: 'l', ß: 'ss', æ: 'ae', ı: 'i' };

/** minúsculas, sin espacios, sin tildes ni diéresis, pero respetando la ñ */
export function normalize(word) {
  const out = [];
  for (const ch of String(word).trim().toLowerCase().normalize('NFD')) {
    if (ch === '̃' && out[out.length - 1] === 'n') out[out.length - 1] = 'ñ';
    else if (/\p{M}/u.test(ch)) continue;
    else if (LETRAS[ch]) out.push(LETRAS[ch]);
    else if (/[a-zñ]/.test(ch)) out.push(ch);
  }
  return out.join('');
}
