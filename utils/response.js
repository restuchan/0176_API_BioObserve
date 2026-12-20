// Format respons standar: { success, message, data, meta? }
const ok = (res, data = null, message = 'Berhasil', status = 200, meta = undefined) => {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(status).json(body);
};

const fail = (res, status, message, data = null) =>
  res.status(status).json({ success: false, message, data });

module.exports = { ok, fail };
