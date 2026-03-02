
export const formatCurrency = (val: number) => val.toLocaleString('vi-VN');

export const timeSince = (ts: number) => {
  const seconds = Math.floor((Date.now() - ts) / 1000);
  if (seconds < 60) return "Vừa xong";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} phút trước`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} giờ trước`;
  return new Date(ts).toLocaleDateString('vi-VN');
};
