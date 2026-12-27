export const HIEU = '#1b5947'; // xanh ngọc của logo, sắc trầm hơn một chút để làm nền
export const MENH = {
  kim: { ten: 'Kim', mau: '#535c66', hop: 'trắng, bạc, vàng, nâu đất', tranh: 'đỏ, hồng, tím', da: ['thachanhtrang', 'manaotrang', 'tocvang', 'matho'], ky: ['manaodo', 'thachanhhong', 'thachanhtim'], sinh: 'Thổ sinh Kim', khac: 'Hỏa khắc Kim' },
  moc: { ten: 'Mộc', mau: '#35511f', hop: 'xanh lá, đen, xanh dương', tranh: 'trắng, bạc', da: ['ngocbich', 'dongling', 'aquamarine', 'obsidian'], ky: ['thachanhtrang', 'manaotrang'], sinh: 'Thủy sinh Mộc', khac: 'Kim khắc Mộc' },
  thuy: { ten: 'Thủy', mau: '#13264f', hop: 'đen, xanh dương, trắng, bạc', tranh: 'vàng, nâu đất', da: ['lapis', 'aquamarine', 'obsidian', 'thachanhtrang'], ky: ['matho', 'tocvang'], sinh: 'Kim sinh Thủy', khac: 'Thổ khắc Thủy' },
  hoa: { ten: 'Hỏa', mau: '#5a0d13', hop: 'đỏ, hồng, tím, xanh lá', tranh: 'đen, xanh dương', da: ['manaodo', 'thachanhtim', 'thachanhhong', 'ngocbich'], ky: ['obsidian', 'lapis', 'aquamarine'], sinh: 'Mộc sinh Hỏa', khac: 'Thủy khắc Hỏa' },
  tho: { ten: 'Thổ', mau: '#674417', hop: 'vàng, nâu đất, đỏ, hồng, tím', tranh: 'xanh lá', da: ['matho', 'tocvang', 'manaodo', 'thachanhtim'], ky: ['ngocbich', 'dongling'], sinh: 'Hỏa sinh Thổ', khac: 'Mộc khắc Thổ' }
};
const AM = 'Hải Trung Kim,Lô Trung Hỏa,Đại Lâm Mộc,Lộ Bàng Thổ,Kiếm Phong Kim,Sơn Đầu Hỏa,Giản Hạ Thủy,Thành Đầu Thổ,Bạch Lạp Kim,Dương Liễu Mộc,Tuyền Trung Thủy,Ốc Thượng Thổ,Tích Lịch Hỏa,Tùng Bách Mộc,Trường Lưu Thủy,Sa Trung Kim,Sơn Hạ Hỏa,Bình Địa Mộc,Bích Thượng Thổ,Kim Bạch Kim,Phú Đăng Hỏa,Thiên Hà Thủy,Đại Trạch Thổ,Thoa Xuyến Kim,Tang Đố Mộc,Đại Khê Thủy,Sa Trung Thổ,Thiên Thượng Hỏa,Thạch Lựu Mộc,Đại Hải Thủy'.split(',');
const CAN = 'Giáp,Ất,Bính,Đinh,Mậu,Kỷ,Canh,Tân,Nhâm,Quý'.split(','), CHI = 'Tý,Sửu,Dần,Mão,Thìn,Tỵ,Ngọ,Mùi,Thân,Dậu,Tuất,Hợi'.split(',');
const K = { Kim: 'kim', Mộc: 'moc', Thủy: 'thuy', Hỏa: 'hoa', Thổ: 'tho' };
export function tra(nam) { const i = ((nam - 1984) % 60 + 60) % 60, am = AM[i >> 1]; return { nam, canchi: CAN[i % 10] + ' ' + CHI[i % 12], am, id: K[am.split(' ').pop()] }; }
export const DA = {
  matho: 'Mắt hổ', tocvang: 'Thạch anh tóc vàng', thachanhtrang: 'Thạch anh trắng', manaotrang: 'Mã não trắng', thachanhhong: 'Thạch anh hồng', thachanhtim: 'Thạch anh tím',
  manaodo: 'Mã não đỏ', ngocbich: 'Ngọc bích', dongling: 'Đông linh', lapis: 'Lapis lazuli', aquamarine: 'Aquamarine', obsidian: 'Obsidian đen'
};
// Số hạt vừa cổ tay: chu vi trong = tổng đường kính hạt - pi x đường kính hạt; cộng 1 cm cho thoải mái
export const soHat = (tay, d) => Math.round((tay * 10 + 10 + Math.PI * d) / d);
