-- ============================================================================
-- CƠ SỞ DỮ LIỆU HỆ THỐNG QUẢN LÝ CỬA HÀNG QUẦN ÁO (NHÓM 11 - ĐH GTVT)
-- Thiết kế chuẩn theo Biểu đồ lớp Chương 2.2 (12 thực thể)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS pttk_quan_ly_quan_ao
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE pttk_quan_ly_quan_ao;

-- 1. Người dùng (vaiTro: 0 Quản lý, 1 Nhân viên, 2 Khách hàng)
CREATE TABLE nguoi_dung (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ten_dang_nhap VARCHAR(50) NOT NULL UNIQUE,
  mat_khau VARCHAR(255) NOT NULL,
  ho_ten VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  so_dien_thoai VARCHAR(20) NOT NULL,
  dia_chi VARCHAR(255) DEFAULT NULL,
  ngay_sinh DATE DEFAULT NULL,
  anh_dai_dien VARCHAR(500) DEFAULT NULL,
  ma_nhan_vien VARCHAR(20) UNIQUE DEFAULT NULL,
  bo_phan VARCHAR(100) DEFAULT NULL,
  vai_tro TINYINT NOT NULL DEFAULT 2 COMMENT '0: Quản lý, 1: Nhân viên, 2: Khách hàng',
  trang_thai TINYINT NOT NULL DEFAULT 1 COMMENT '0: Không hoạt động, 1: Hoạt động',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Danh mục sản phẩm
CREATE TABLE danh_muc (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ten_danh_muc VARCHAR(120) NOT NULL UNIQUE,
  mo_ta TEXT DEFAULT NULL,
  trang_thai TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Màu sắc
CREATE TABLE mau_sac (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ten_mau VARCHAR(60) NOT NULL UNIQUE,
  ma_mau CHAR(7) NOT NULL,
  trang_thai TINYINT NOT NULL DEFAULT 1
) ENGINE=InnoDB;

-- 4. Kích thước
CREATE TABLE kich_thuoc (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ten_kich_thuoc VARCHAR(20) NOT NULL UNIQUE,
  thu_tu_hien_thi INT NOT NULL DEFAULT 1,
  trang_thai TINYINT NOT NULL DEFAULT 1
) ENGINE=InnoDB;

-- 5. Sản phẩm
CREATE TABLE san_pham (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ma_san_pham VARCHAR(30) NOT NULL UNIQUE,
  ten_san_pham VARCHAR(200) NOT NULL,
  danh_muc_id INT NOT NULL,
  thuong_hieu VARCHAR(100) DEFAULT 'N11 Studio',
  mo_ta TEXT DEFAULT NULL,
  luot_xem INT NOT NULL DEFAULT 0,
  trang_thai TINYINT NOT NULL DEFAULT 1,
  ngay_nhap DATE DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_sp_danh_muc FOREIGN KEY (danh_muc_id) REFERENCES danh_muc(id)
) ENGINE=InnoDB;

-- 6. Biến thể sản phẩm
CREATE TABLE bien_the_san_pham (
  id INT AUTO_INCREMENT PRIMARY KEY,
  san_pham_id INT NOT NULL,
  mau_sac_id INT NOT NULL,
  kich_thuoc_id INT NOT NULL,
  ma_sku VARCHAR(50) NOT NULL UNIQUE,
  gia_ban DECIMAL(14,2) NOT NULL,
  gia_khuyen_mai DECIMAL(14,2) DEFAULT 0,
  so_luong_ton INT NOT NULL DEFAULT 0,
  trang_thai TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_bt_sp FOREIGN KEY (san_pham_id) REFERENCES san_pham(id),
  CONSTRAINT fk_bt_mau FOREIGN KEY (mau_sac_id) REFERENCES mau_sac(id),
  CONSTRAINT fk_bt_size FOREIGN KEY (kich_thuoc_id) REFERENCES kich_thuoc(id)
) ENGINE=InnoDB;

-- 7. Hình ảnh sản phẩm
CREATE TABLE hinh_anh_san_pham (
  id INT AUTO_INCREMENT PRIMARY KEY,
  san_pham_id INT NOT NULL,
  duong_dan_hinh_anh MEDIUMTEXT NOT NULL,
  mo_ta_anh VARCHAR(200) DEFAULT NULL,
  la_anh_chinh TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_img_sp FOREIGN KEY (san_pham_id) REFERENCES san_pham(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. Giỏ hàng (1-1 với Người dùng)
CREATE TABLE gio_hang (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nguoi_dung_id INT NOT NULL UNIQUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_gh_user FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 9. Chi tiết giỏ hàng
CREATE TABLE chi_tiet_gio_hang (
  id INT AUTO_INCREMENT PRIMARY KEY,
  gio_hang_id INT NOT NULL,
  bien_the_san_pham_id INT NOT NULL,
  so_luong INT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_ctgh_gh FOREIGN KEY (gio_hang_id) REFERENCES gio_hang(id) ON DELETE CASCADE,
  CONSTRAINT fk_ctgh_bt FOREIGN KEY (bien_the_san_pham_id) REFERENCES bien_the_san_pham(id)
) ENGINE=InnoDB;

-- 10. Khuyến mãi
CREATE TABLE khuyen_mai (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ten_khuyen_mai VARCHAR(160) NOT NULL,
  ma_khuyen_mai VARCHAR(40) NOT NULL UNIQUE,
  phan_tram_khuyen_mai DECIMAL(5,2) NOT NULL,
  ngay_bat_dau DATE NOT NULL,
  ngay_ket_thuc DATE NOT NULL,
  mo_ta TEXT DEFAULT NULL,
  trang_thai TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 11. Đơn hàng
CREATE TABLE don_hang (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ma_don_hang VARCHAR(30) NOT NULL UNIQUE,
  nguoi_dung_id INT NOT NULL,
  nhan_vien_id INT DEFAULT NULL,
  khuyen_mai_id INT DEFAULT NULL,
  ten_nguoi_nhan VARCHAR(120) NOT NULL,
  so_dien_thoai_nguoi_nhan VARCHAR(20) NOT NULL,
  dia_chi_giao_hang VARCHAR(255) NOT NULL,
  ghi_chu TEXT DEFAULT NULL,
  tam_tinh DECIMAL(14,2) NOT NULL DEFAULT 0,
  tien_giam DECIMAL(14,2) NOT NULL DEFAULT 0,
  tong_tien DECIMAL(14,2) NOT NULL,
  thoi_gian_dat_hang DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  trang_thai_thanh_toan TINYINT NOT NULL DEFAULT 0 COMMENT '0: Chưa thanh toán, 1: Đã thanh toán',
  trang_thai_mua TINYINT NOT NULL DEFAULT 0 COMMENT '0: Đã đặt, 1: Đang chuẩn bị, 2: Đang giao, 3: Thành công, 4: Thất bại',
  phuong_thuc_thanh_toan TINYINT NOT NULL DEFAULT 0 COMMENT '0: Tiền mặt, 1: QR chuyển khoản',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_dh_user FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung(id),
  CONSTRAINT fk_dh_staff FOREIGN KEY (nhan_vien_id) REFERENCES nguoi_dung(id),
  CONSTRAINT fk_dh_km FOREIGN KEY (khuyen_mai_id) REFERENCES khuyen_mai(id)
) ENGINE=InnoDB;

-- 12. Chi tiết đơn hàng
CREATE TABLE chi_tiet_don_hang (
  id INT AUTO_INCREMENT PRIMARY KEY,
  don_hang_id INT NOT NULL,
  bien_the_san_pham_id INT NOT NULL,
  don_gia DECIMAL(14,2) NOT NULL,
  so_luong INT NOT NULL,
  thanh_tien DECIMAL(14,2) NOT NULL,
  CONSTRAINT fk_ctdh_dh FOREIGN KEY (don_hang_id) REFERENCES don_hang(id) ON DELETE CASCADE,
  CONSTRAINT fk_ctdh_bt FOREIGN KEY (bien_the_san_pham_id) REFERENCES bien_the_san_pham(id)
) ENGINE=InnoDB;

-- Dữ liệu mẫu khởi tạo cơ bản
INSERT INTO danh_muc (ten_danh_muc, mo_ta, trang_thai) VALUES
('Áo thun & Polo', 'Áo thun cotton, áo polo nam nữ thoáng mát', 1),
('Áo sơ mi', 'Áo sơ mi công sở, Oxford, Linen', 1),
('Áo khoác & Blazer', 'Blazer dáng suông, áo khoác bomber', 1),
('Quần dài & Jeans', 'Quần tây âu, quần kaki và quần jeans', 1),
('Váy & Đầm', 'Đầm midi công sở, chân váy xếp ly', 1),
('Đồ thu đông', 'Áo hoodie nỉ bông, áo len dệt kim', 1);

INSERT INTO mau_sac (ten_mau, ma_mau, trang_thai) VALUES
('Đen', '#1F2937', 1), ('Trắng kem', '#F5F3EF', 1), ('Xanh Navy', '#1E3A5F', 1), ('Be cát', '#D6C7B2', 1);

INSERT INTO kich_thuoc (ten_kich_thuoc, thu_tu_hien_thi, trang_thai) VALUES
('XS', 1, 1), ('S', 2, 1), ('M', 3, 1), ('L', 4, 1), ('XL', 5, 1), ('XXL', 6, 1);
