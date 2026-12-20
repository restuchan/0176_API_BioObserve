// Mengubah parameter id menjadi bilangan bulat positif, atau null bila tidak valid
const toId = (v) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};

const like = (v) => `%${String(v || '').trim()}%`;

module.exports = { toId, like };
