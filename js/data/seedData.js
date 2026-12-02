(function (global) {
  'use strict';

  var App = global.App = global.App || {};

  function hashPassword(plain) {
    var str = String(plain || '');
    var hash = 5381;
    for (var i = 0; i < str.length; i++) {
      hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
    }
    return 'sha1_' + (hash >>> 0).toString(16);
  }

  function daysAgoIso(days, hour) {
    var d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(hour || 10, 15, 0, 0);
    return d.toISOString();
  }

  function dateOffsetStr(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function createInitialState() {
    var E = App.Enums;
    var defaultPass = hashPassword('123456');

    var danhMucs = [
      { id: 1, tenDanhMuc: 'Áo thun & Polo', moTa: 'Áo thun cotton, áo polo nam nữ thoáng mát mặc hàng ngày', trangThai: 1 },
      { id: 2, tenDanhMuc: 'Áo sơ mi', moTa: 'Áo sơ mi công sở, Oxford, Linen thanh lịch', trangThai: 1 },
      { id: 3, tenDanhMuc: 'Áo khoác & Blazer', moTa: 'Blazer dáng suông, áo khoác bomber và denim cá tính', trangThai: 1 },
      { id: 4, tenDanhMuc: 'Quần dài & Jeans', moTa: 'Quần tây âu, quần kaki và quần jeans form chuẩn', trangThai: 1 },
      { id: 5, tenDanhMuc: 'Váy & Đầm', moTa: 'Đầm midi công sở, chân váy xếp ly thời trang nữ', trangThai: 1 },
      { id: 6, tenDanhMuc: 'Đồ thu đông', moTa: 'Áo hoodie nỉ bông, áo len dệt kim giữ ấm', trangThai: 1 }
    ];

    var mauSacs = [
      { id: 1, tenMau: 'Đen', maMau: '#1F2937', trangThai: 1 },
      { id: 2, tenMau: 'Trắng kem', maMau: '#F5F3EF', trangThai: 1 },
      { id: 3, tenMau: 'Xanh Navy', maMau: '#1E3A5F', trangThai: 1 },
      { id: 4, tenMau: 'Be cát', maMau: '#D6C7B2', trangThai: 1 },
      { id: 5, tenMau: 'Xám ghi', maMau: '#6B7280', trangThai: 1 },
      { id: 6, tenMau: 'Nâu đất', maMau: '#7C4A2D', trangThai: 1 },
      { id: 7, tenMau: 'Xanh rêu', maMau: '#3F6212', trangThai: 1 },
      { id: 8, tenMau: 'Đỏ rượu', maMau: '#881337', trangThai: 1 }
    ];

    var kichThuocs = [
      { id: 1, tenKichThuoc: 'XS', thuTuHienThi: 1, trangThai: 1 },
      { id: 2, tenKichThuoc: 'S', thuTuHienThi: 2, trangThai: 1 },
      { id: 3, tenKichThuoc: 'M', thuTuHienThi: 3, trangThai: 1 },
      { id: 4, tenKichThuoc: 'L', thuTuHienThi: 4, trangThai: 1 },
      { id: 5, tenKichThuoc: 'XL', thuTuHienThi: 5, trangThai: 1 },
      { id: 6, tenKichThuoc: 'XXL', thuTuHienThi: 6, trangThai: 1 }
    ];

    var nguoiDungs = [
      {
        id: 1, tenDangNhap: 'admin', matKhau: defaultPass, hoTen: 'Hoàng Duy Mạnh',
        email: 'admin@n11fashion.vn', soDienThoai: '0912345601', diaChi: 'Số 3 Cầu Giấy, Đống Đa, Hà Nội',
        ngaySinh: '2001-05-12', vaiTro: E.VAI_TRO.QUAN_LY, trangThai: 1, maNhanVien: 'QL001', boPhan: 'Quản trị hệ thống'
      },
      {
        id: 2, tenDangNhap: 'nhanvien1', matKhau: defaultPass, hoTen: 'Nguyễn Thị Nga',
        email: 'nga.nv@n11fashion.vn', soDienThoai: '0912345602', diaChi: '45 Nguyễn Chí Thanh, Ba Đình, Hà Nội',
        ngaySinh: '2002-08-20', vaiTro: E.VAI_TRO.NHAN_VIEN, trangThai: 1, maNhanVien: 'NV001', boPhan: 'Xử lý đơn hàng'
      },
      {
        id: 3, tenDangNhap: 'nhanvien2', matKhau: defaultPass, hoTen: 'Nguyễn Gia Linh',
        email: 'linh.nv@n11fashion.vn', soDienThoai: '0912345603', diaChi: '18 Láng Hạ, Đống Đa, Hà Nội',
        ngaySinh: '2002-11-04', vaiTro: E.VAI_TRO.NHAN_VIEN, trangThai: 1, maNhanVien: 'NV002', boPhan: 'Bán hàng tại quầy'
      },
      {
        id: 4, tenDangNhap: 'khachhang1', matKhau: defaultPass, hoTen: 'Đinh Văn Ngọc Vũ',
        email: 'vu.kh@gmail.com', soDienThoai: '0987654321', diaChi: '102 Trần Duy Hưng, Cầu Giấy, Hà Nội',
        ngaySinh: '2001-03-15', vaiTro: E.VAI_TRO.KHACH_HANG, trangThai: 1
      },
      {
        id: 5, tenDangNhap: 'khachhang2', matKhau: defaultPass, hoTen: 'Trần Minh Anh',
        email: 'minhanh@gmail.com', soDienThoai: '0976543210', diaChi: '28 Kim Mã, Ba Đình, Hà Nội',
        ngaySinh: '2000-09-25', vaiTro: E.VAI_TRO.KHACH_HANG, trangThai: 1
      },
      {
        id: 6, tenDangNhap: 'khachhang3', matKhau: defaultPass, hoTen: 'Lê Quốc Bảo',
        email: 'quocbao@gmail.com', soDienThoai: '0965432109', diaChi: '74 Xã Đàn, Đống Đa, Hà Nội',
        ngaySinh: '1999-12-08', vaiTro: E.VAI_TRO.KHACH_HANG, trangThai: 1
      },
      {
        id: 7, tenDangNhap: 'khachhang4', matKhau: defaultPass, hoTen: 'Phạm Thảo Vy',
        email: 'thaovy@gmail.com', soDienThoai: '0934567890', diaChi: '15 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội',
        ngaySinh: '2003-01-19', vaiTro: E.VAI_TRO.KHACH_HANG, trangThai: 1
      },
      {
        id: 8, tenDangNhap: 'locked_user', matKhau: defaultPass, hoTen: 'Tài Khoản Tạm Khóa',
        email: 'locked@gmail.com', soDienThoai: '0901112223', diaChi: 'Hà Nội',
        ngaySinh: '2000-01-01', vaiTro: E.VAI_TRO.KHACH_HANG, trangThai: 0
      }
    ];

    var sanPhams = [
      { id: 1, maSanPham: 'SP001', tenSanPham: 'Áo Thun Cotton Supima Cổ Tròn', danhMucId: 1, thuongHieu: 'N11 Essentials', garmentType: 'tshirt', moTa: 'Chất liệu 100% Cotton Supima mềm mịn, thấm hút mồ hôi tốt, giữ form sau nhiều lần giặt.', luotXem: 342, trangThai: 1, ngayNhap: dateOffsetStr(-40) },
      { id: 2, maSanPham: 'SP002', tenSanPham: 'Áo Polo Pique Phối Bo Dáng Slim', danhMucId: 1, thuongHieu: 'N11 Classic', garmentType: 'polo', moTa: 'Vải cá sấu Pique co giãn 4 chiều, cổ dệt đứng form lịch sự, phù hợp đi làm và dạo phố.', luotXem: 289, trangThai: 1, ngayNhap: dateOffsetStr(-35) },
      { id: 3, maSanPham: 'SP003', tenSanPham: 'Áo Sơ Mi Oxford Dài Tay Công Sở', danhMucId: 2, thuongHieu: 'N11 Tailored', garmentType: 'shirt', moTa: 'Vải Oxford dệt dày dặn, ít nhăn, đường may tỉ mỉ với túi ngực tiện dụng.', luotXem: 215, trangThai: 1, ngayNhap: dateOffsetStr(-30) },
      { id: 4, maSanPham: 'SP004', tenSanPham: 'Áo Sơ Mi Linen Tự Nhiên Thoáng Mát', danhMucId: 2, thuongHieu: 'N11 Resort', garmentType: 'shirt', moTa: 'Sợi lanh tự nhiên thoáng khí, phong cách tối giản thanh lịch cho mùa hè.', luotXem: 174, trangThai: 1, ngayNhap: dateOffsetStr(-28) },
      { id: 5, maSanPham: 'SP005', tenSanPham: 'Áo Blazer Dáng Suông Hai Hàng Khuy', danhMucId: 3, thuongHieu: 'N11 Tailored', garmentType: 'blazer', moTa: 'Thiết kế ve áo cổ điển, lót lụa bên trong, tôn dáng sang trọng cho môi trường công sở.', luotXem: 410, trangThai: 1, ngayNhap: dateOffsetStr(-25) },
      { id: 6, maSanPham: 'SP006', tenSanPham: 'Áo Khoác Bomber Gió 2 Lớp Chống Nước', danhMucId: 3, thuongHieu: 'N11 Urban', garmentType: 'jacket', moTa: 'Vải dù trượt nước nhẹ, khóa kéo kim loại cao cấp, bo gấu co giãn năng động.', luotXem: 256, trangThai: 1, ngayNhap: dateOffsetStr(-22) },
      { id: 7, maSanPham: 'SP007', tenSanPham: 'Quần Tây Âu Ống Đứng Lịch Lãm', danhMucId: 4, thuongHieu: 'N11 Tailored', garmentType: 'trousers', moTa: 'Chất vải tuyết mưa cao cấp chống nhăn, ống đứng tôn chiều cao, dễ phối cùng sơ mi & blazer.', luotXem: 318, trangThai: 1, ngayNhap: dateOffsetStr(-20) },
      { id: 8, maSanPham: 'SP008', tenSanPham: 'Quần Jeans Selvedge Raw Denim', danhMucId: 4, thuongHieu: 'N11 Denim', garmentType: 'jeans', moTa: 'Denim 12oz bền chắc, đường chỉ nổi tinh tế, form straight-fit thoải mái cả ngày.', luotXem: 277, trangThai: 1, ngayNhap: dateOffsetStr(-18) },
      { id: 9, maSanPham: 'SP009', tenSanPham: 'Đầm Midi Xếp Ly Thanh Lịch', danhMucId: 5, thuongHieu: 'N11 Femme', garmentType: 'dress', moTa: 'Dáng chữ A nhấn eo nhẹ nhàng, tà váy xếp ly mềm mại tạo chuyển động thướt tha.', luotXem: 365, trangThai: 1, ngayNhap: dateOffsetStr(-15) },
      { id: 10, maSanPham: 'SP010', tenSanPham: 'Chân Váy Xếp Ly Dáng Dài Vintage', danhMucId: 5, thuongHieu: 'N11 Femme', garmentType: 'skirt', moTa: 'Cạp cao tôn vòng eo, nếp gấp giữ form chuẩn, dễ dàng kết hợp áo thun hoặc áo len.', luotXem: 198, trangThai: 1, ngayNhap: dateOffsetStr(-12) },
      { id: 11, maSanPham: 'SP011', tenSanPham: 'Áo Hoodie Nỉ Bông Heavyweight 420gsm', danhMucId: 6, thuongHieu: 'N11 Urban', garmentType: 'hoodie', moTa: 'Nỉ cotton dày dặn giữ ấm vượt trội, mũ 2 lớp đứng form, túi kangaroo rộng rãi.', luotXem: 430, trangThai: 1, ngayNhap: dateOffsetStr(-10) },
      { id: 12, maSanPham: 'SP012', tenSanPham: 'Áo Len Dệt Kim Cổ Tròn Merino', danhMucId: 6, thuongHieu: 'N11 Classic', garmentType: 'sweater', moTa: 'Sợi len dệt mịn không gây ngứa, bo cổ tay chắc chắn, giữ ấm nhẹ nhàng cho ngày se lạnh.', luotXem: 224, trangThai: 1, ngayNhap: dateOffsetStr(-7) }
    ];

    var bienTheSpec = [
      // SP1: T-shirt (màu Đen 1, Trắng kem 2, Xanh Navy 3)
      [1, 1, 2, 'SP001-DEN-S', 290000, 249000, 28],
      [1, 1, 3, 'SP001-DEN-M', 290000, 249000, 35],
      [1, 1, 4, 'SP001-DEN-L', 290000, 249000, 18],
      [1, 2, 3, 'SP001-TRK-M', 290000, 249000, 22],
      [1, 2, 4, 'SP001-TRK-L', 290000, 249000, 14],
      [1, 3, 3, 'SP001-NAV-M', 290000, 0, 19],
      // SP2: Polo
      [2, 3, 3, 'SP002-NAV-M', 420000, 369000, 24],
      [2, 3, 4, 'SP002-NAV-L', 420000, 369000, 16],
      [2, 2, 3, 'SP002-TRK-M', 420000, 0, 20],
      [2, 7, 4, 'SP002-REU-L', 420000, 369000, 12],
      // SP3: Sơ mi Oxford
      [3, 2, 3, 'SP003-TRK-M', 480000, 0, 25],
      [3, 2, 4, 'SP003-TRK-L', 480000, 0, 18],
      [3, 3, 3, 'SP003-NAV-M', 480000, 429000, 14],
      [3, 5, 4, 'SP003-XAM-L', 480000, 429000, 9],
      // SP4: Sơ mi Linen
      [4, 4, 2, 'SP004-BEC-S', 520000, 459000, 15],
      [4, 4, 3, 'SP004-BEC-M', 520000, 459000, 21],
      [4, 2, 3, 'SP004-TRK-M', 520000, 0, 11],
      [4, 6, 4, 'SP004-NAU-L', 520000, 0, 4], // low stock alert
      // SP5: Blazer
      [5, 1, 3, 'SP005-DEN-M', 1490000, 1290000, 10],
      [5, 1, 4, 'SP005-DEN-L', 1490000, 1290000, 8],
      [5, 4, 2, 'SP005-BEC-S', 1490000, 0, 12],
      [5, 6, 3, 'SP005-NAU-M', 1490000, 1290000, 3], // low stock alert
      // SP6: Bomber Jacket
      [6, 7, 3, 'SP006-REU-M', 890000, 749000, 16],
      [6, 7, 4, 'SP006-REU-L', 890000, 749000, 12],
      [6, 1, 4, 'SP006-DEN-L', 890000, 0, 19],
      [6, 1, 5, 'SP006-DEN-XL', 890000, 0, 9],
      // SP7: Quần tây
      [7, 1, 3, 'SP007-DEN-M', 590000, 0, 22],
      [7, 1, 4, 'SP007-DEN-L', 590000, 0, 17],
      [7, 5, 3, 'SP007-XAM-M', 590000, 529000, 14],
      [7, 4, 4, 'SP007-BEC-L', 590000, 529000, 11],
      // SP8: Jeans
      [8, 3, 3, 'SP008-NAV-M', 680000, 599000, 20],
      [8, 3, 4, 'SP008-NAV-L', 680000, 599000, 15],
      [8, 1, 4, 'SP008-DEN-L', 680000, 0, 13],
      [8, 1, 5, 'SP008-DEN-XL', 680000, 0, 7],
      // SP9: Đầm Midi
      [9, 8, 2, 'SP009-DOR-S', 790000, 690000, 14],
      [9, 8, 3, 'SP009-DOR-M', 790000, 690000, 18],
      [9, 4, 2, 'SP009-BEC-S', 790000, 0, 11],
      [9, 1, 3, 'SP009-DEN-M', 790000, 0, 9],
      // SP10: Chân váy
      [10, 6, 1, 'SP010-NAU-XS', 490000, 429000, 12],
      [10, 6, 2, 'SP010-NAU-S', 490000, 429000, 16],
      [10, 1, 2, 'SP010-DEN-S', 490000, 0, 15],
      [10, 4, 3, 'SP010-BEC-M', 490000, 0, 10],
      // SP11: Hoodie
      [11, 5, 3, 'SP011-XAM-M', 650000, 549000, 25],
      [11, 5, 4, 'SP011-XAM-L', 650000, 549000, 19],
      [11, 1, 4, 'SP011-DEN-L', 650000, 549000, 21],
      [11, 8, 5, 'SP011-DOR-XL', 650000, 0, 8],
      // SP12: Áo len
      [12, 6, 3, 'SP012-NAU-M', 560000, 0, 14],
      [12, 4, 3, 'SP012-BEC-M', 560000, 499000, 16],
      [12, 3, 4, 'SP012-NAV-L', 560000, 499000, 11]
    ];

    var bienTheSanPhams = bienTheSpec.map(function (b, idx) {
      return {
        id: idx + 1,
        sanPhamId: b[0],
        mauSacId: b[1],
        kichThuocId: b[2],
        maSku: b[3],
        giaBan: b[4],
        giaKhuyenMai: b[5],
        soLuongTon: b[6],
        trangThai: 1
      };
    });

    // Build 2-3 crisp SVG gallery images per product
    var colorMap = {};
    mauSacs.forEach(function (m) { colorMap[m.id] = m; });
    var hinhAnhSanPhams = [];
    var imgId = 1;
    sanPhams.forEach(function (sp) {
      var prodVariants = bienTheSanPhams.filter(function (v) { return v.sanPhamId === sp.id; });
      var firstColor = colorMap[prodVariants[0] ? prodVariants[0].mauSacId : 1];
      var secondColorId = null;
      for (var i = 0; i < prodVariants.length; i++) {
        if (prodVariants[i].mauSacId !== firstColor.id) {
          secondColorId = prodVariants[i].mauSacId;
          break;
        }
      }
      var secondColor = secondColorId ? colorMap[secondColorId] : firstColor;
      hinhAnhSanPhams.push({
        id: imgId++,
        sanPhamId: sp.id,
        duongDanHinhAnh: App.Art.renderGarmentDataUri(sp.garmentType, firstColor.maMau, sp.maSanPham + ' • ' + firstColor.tenMau, 'front'),
        moTaAnh: 'Mặt trước - ' + firstColor.tenMau,
        laAnhChinh: true
      });
      hinhAnhSanPhams.push({
        id: imgId++,
        sanPhamId: sp.id,
        duongDanHinhAnh: App.Art.renderGarmentDataUri(sp.garmentType, secondColor.maMau, sp.thuongHieu + ' • ' + secondColor.tenMau, 'detail'),
        moTaAnh: 'Chi tiết vải - ' + secondColor.tenMau,
        laAnhChinh: false
      });
      hinhAnhSanPhams.push({
        id: imgId++,
        sanPhamId: sp.id,
        duongDanHinhAnh: App.Art.renderGarmentDataUri(sp.garmentType, firstColor.maMau, 'Form chuẩn N11 Studio', 'tag'),
        moTaAnh: 'Tem & Form dáng',
        laAnhChinh: false
      });
    });

    var khuyenMais = [
      {
        id: 1, tenKhuyenMai: 'Chào bạn mới - Giảm 10%', maKhuyenMai: 'SALE10',
        phanTramKhuyenMai: 10, ngayBatDau: dateOffsetStr(-30), ngayKetThuc: dateOffsetStr(90),
        moTa: 'Áp dụng cho mọi đơn hàng mua sắm tại cửa hàng và website.', trangThai: 1
      },
      {
        id: 2, tenKhuyenMai: 'Ưu đãi Thời trang 20%', maKhuyenMai: 'THOITRANG20',
        phanTramKhuyenMai: 20, ngayBatDau: dateOffsetStr(-15), ngayKetThuc: dateOffsetStr(60),
        moTa: 'Giảm ngay 20% tổng giá trị đơn hàng bộ sưu tập mới.', trangThai: 1
      },
      {
        id: 3, tenKhuyenMai: 'Đặc quyền Thành viên VIP 30%', maKhuyenMai: 'VIP30',
        phanTramKhuyenMai: 30, ngayBatDau: dateOffsetStr(-10), ngayKetThuc: dateOffsetStr(30),
        moTa: 'Ưu đãi đặc biệt 30% dành cho khách hàng thân thiết.', trangThai: 1
      },
      {
        id: 4, tenKhuyenMai: 'Khuyến mãi Tết đã hết hạn', maKhuyenMai: 'TET2026',
        phanTramKhuyenMai: 25, ngayBatDau: dateOffsetStr(-120), ngayKetThuc: dateOffsetStr(-40),
        moTa: 'Chương trình đã kết thúc (dùng để kiểm thử mã hết hạn).', trangThai: 1
      },
      {
        id: 5, tenKhuyenMai: 'Flash Sale tạm ngừng', maKhuyenMai: 'FLASH50',
        phanTramKhuyenMai: 50, ngayBatDau: dateOffsetStr(-5), ngayKetThuc: dateOffsetStr(15),
        moTa: 'Đang tạm ngừng kích hoạt bởi Quản lý.', trangThai: 0
      }
    ];

    // 14 realistic orders across last 40 days
    var orderSpecs = [
      { ma: 'DH261001', uid: 4, nv: 2, km: 1, ten: 'Đinh Văn Ngọc Vũ', sdt: '0987654321', dc: '102 Trần Duy Hưng, Hà Nội', days: 38, ttTT: 1, ttMua: 3, pttt: 1, loai: 'ONLINE', items: [[1, 2], [27, 1]] },
      { ma: 'DH261002', uid: 5, nv: 2, km: null, ten: 'Trần Minh Anh', sdt: '0976543210', dc: '28 Kim Mã, Hà Nội', days: 32, ttTT: 1, ttMua: 3, pttt: 0, loai: 'ONLINE', items: [[35, 1], [39, 1]] },
      { ma: 'DH261003', uid: 6, nv: 3, km: 2, ten: 'Lê Quốc Bảo', sdt: '0965432109', dc: '74 Xã Đàn, Hà Nội', days: 27, ttTT: 1, ttMua: 3, pttt: 1, loai: 'POS', items: [[19, 1], [11, 2]] },
      { ma: 'DH261004', uid: 7, nv: 2, km: null, ten: 'Phạm Thảo Vy', sdt: '0934567890', dc: '15 Lý Thường Kiệt, Hà Nội', days: 23, ttTT: 1, ttMua: 3, pttt: 0, loai: 'ONLINE', items: [[36, 1], [43, 1]] },
      { ma: 'DH261005', uid: 4, nv: 3, km: null, ten: 'Đinh Văn Ngọc Vũ', sdt: '0987654321', dc: '102 Trần Duy Hưng, Hà Nội', days: 19, ttTT: 0, ttMua: 4, pttt: 0, loai: 'ONLINE', items: [[7, 1]] },
      { ma: 'DH261006', uid: 5, nv: 2, km: 1, ten: 'Trần Minh Anh', sdt: '0976543210', dc: '28 Kim Mã, Hà Nội', days: 15, ttTT: 1, ttMua: 3, pttt: 1, loai: 'ONLINE', items: [[21, 1], [40, 1]] },
      { ma: 'DH261007', uid: 6, nv: 3, km: null, ten: 'Lê Quốc Bảo', sdt: '0965432109', dc: '74 Xã Đàn, Hà Nội', days: 11, ttTT: 1, ttMua: 3, pttt: 0, loai: 'POS', items: [[23, 1], [31, 1]] },
      { ma: 'DH261008', uid: 7, nv: 2, km: 2, ten: 'Phạm Thảo Vy', sdt: '0934567890', dc: '15 Lý Thường Kiệt, Hà Nội', days: 8, ttTT: 1, ttMua: 3, pttt: 1, loai: 'ONLINE', items: [[37, 1], [47, 1]] },
      { ma: 'DH261009', uid: 4, nv: 2, km: 1, ten: 'Đinh Văn Ngọc Vũ', sdt: '0987654321', dc: '102 Trần Duy Hưng, Hà Nội', days: 5, ttTT: 1, ttMua: 2, pttt: 1, loai: 'ONLINE', items: [[43, 1], [2, 2]] },
      { ma: 'DH261010', uid: 5, nv: 2, km: null, ten: 'Trần Minh Anh', sdt: '0976543210', dc: '28 Kim Mã, Hà Nội', days: 3, ttTT: 0, ttMua: 2, pttt: 0, loai: 'ONLINE', items: [[15, 1], [41, 1]] },
      { ma: 'DH261011', uid: 6, nv: 3, km: null, ten: 'Lê Quốc Bảo', sdt: '0965432109', dc: '74 Xã Đàn, Hà Nội', days: 2, ttTT: 1, ttMua: 1, pttt: 1, loai: 'ONLINE', items: [[24, 1]] },
      { ma: 'DH261012', uid: 7, nv: 2, km: 1, ten: 'Phạm Thảo Vy', sdt: '0934567890', dc: '15 Lý Thường Kiệt, Hà Nội', days: 1, ttTT: 0, ttMua: 1, pttt: 0, loai: 'ONLINE', items: [[48, 1], [42, 1]] },
      { ma: 'DH261013', uid: 4, nv: null, km: null, ten: 'Đinh Văn Ngọc Vũ', sdt: '0987654321', dc: '102 Trần Duy Hưng, Hà Nội', days: 0, ttTT: 0, ttMua: 0, pttt: 0, loai: 'ONLINE', items: [[8, 1], [29, 1]] },
      { ma: 'DH261014', uid: 5, nv: null, km: 2, ten: 'Trần Minh Anh', sdt: '0976543210', dc: '28 Kim Mã, Hà Nội', days: 0, ttTT: 1, ttMua: 0, pttt: 1, loai: 'ONLINE', items: [[38, 1]] }
    ];

    var variantById = {};
    bienTheSanPhams.forEach(function (v) { variantById[v.id] = v; });
    var promoById = {};
    khuyenMais.forEach(function (k) { promoById[k.id] = k; });

    var donHangs = [];
    var chiTietDonHangs = [];
    var ctdhId = 1;

    orderSpecs.forEach(function (spec, idx) {
      var orderId = idx + 1;
      var tamTinh = 0;
      spec.items.forEach(function (it) {
        var v = variantById[it[0]];
        var price = v.giaKhuyenMai > 0 && v.giaKhuyenMai < v.giaBan ? v.giaKhuyenMai : v.giaBan;
        var qty = it[1];
        var thanhTien = price * qty;
        tamTinh += thanhTien;
        chiTietDonHangs.push({
          id: ctdhId++,
          donHangId: orderId,
          bienTheSanPhamId: v.id,
          donGia: price,
          soLuong: qty,
          thanhTien: thanhTien
        });
      });
      var km = spec.km ? promoById[spec.km] : null;
      var tienGiam = km ? Math.round(tamTinh * km.phanTramKhuyenMai / 100) : 0;
      var tongTien = Math.max(0, tamTinh - tienGiam);
      var createdAt = daysAgoIso(spec.days, 9 + (idx % 9));
      var hist = [{ status: 0, time: createdAt, byUserName: spec.ten, note: 'Khởi tạo đơn hàng' }];
      if (spec.ttMua >= 1 && spec.ttMua <= 3) {
        hist.push({ status: 1, time: createdAt, byUserName: 'Nguyễn Thị Nga', note: 'Tiếp nhận & chuẩn bị hàng' });
      }
      if (spec.ttMua >= 2 && spec.ttMua <= 3) {
        hist.push({ status: 2, time: createdAt, byUserName: 'Nguyễn Thị Nga', note: 'Bàn giao đơn vị vận chuyển' });
      }
      if (spec.ttMua === 3) {
        hist.push({ status: 3, time: createdAt, byUserName: 'Nguyễn Thị Nga', note: 'Giao hàng thành công' });
      }
      if (spec.ttMua === 4) {
        hist.push({ status: 4, time: createdAt, byUserName: 'Nguyễn Gia Linh', note: 'Giao hàng thất bại / Hủy đơn' });
      }

      donHangs.push({
        id: orderId,
        maDonHang: spec.ma,
        nguoiDungId: spec.uid,
        nhanVienId: spec.nv,
        khuyenMaiId: spec.km,
        tenNguoiNhan: spec.ten,
        soDienThoaiNguoiNhan: spec.sdt,
        diaChiGiaoHang: spec.dc,
        ghiChu: spec.loai === 'POS' ? 'Mua trực tiếp tại cửa hàng' : 'Giao giờ hành chính',
        tamTinh: tamTinh,
        tienGiam: tienGiam,
        tongTien: tongTien,
        thoiGianDatHang: createdAt,
        trangThaiThanhToan: spec.ttTT,
        trangThaiMua: spec.ttMua,
        phuongThucThanhToan: spec.pttt,
        daHoanTonKho: spec.ttMua === 4,
        loaiDon: spec.loai,
        statusHistory: hist,
        createdAt: createdAt,
        updatedAt: createdAt
      });
    });

    // 1-1 GioHang for every user
    var gioHangs = nguoiDungs.map(function (u, idx) {
      return { id: idx + 1, nguoiDungId: u.id, createdAt: daysAgoIso(10), updatedAt: daysAgoIso(0) };
    });

    // Pre-seed 2 items in khachhang1 (user id 4 -> gioHangId 4)
    var chiTietGioHangs = [
      { id: 1, gioHangId: 4, bienTheSanPhamId: 1, soLuong: 1, createdAt: daysAgoIso(1), updatedAt: daysAgoIso(1) },
      { id: 2, gioHangId: 4, bienTheSanPhamId: 11, soLuong: 1, createdAt: daysAgoIso(1), updatedAt: daysAgoIso(1) }
    ];

    return {
      schemaVersion: 1,
      nguoiDungs: nguoiDungs,
      danhMucs: danhMucs,
      mauSacs: mauSacs,
      kichThuocs: kichThuocs,
      sanPhams: sanPhams,
      bienTheSanPhams: bienTheSanPhams,
      hinhAnhSanPhams: hinhAnhSanPhams,
      khuyenMais: khuyenMais,
      donHangs: donHangs,
      chiTietDonHangs: chiTietDonHangs,
      gioHangs: gioHangs,
      chiTietGioHangs: chiTietGioHangs
    };
  }

  App.Seed = {
    hashPassword: hashPassword,
    createInitialState: createInitialState
  };
})(window);
