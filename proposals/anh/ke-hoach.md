# Kế hoạch bổ sung ảnh đầu trang

Rà soát ngày 26/12/2026 trên 493 mốc: 109 mốc có ảnh thật, 7 mốc chỉ có tranh AI, 377 mốc chưa có hình.

| Dòng | Chưa có ảnh thật |
|---|---|
| Việt Nam | 212 |
| Thế giới, gồm Phật giáo | 89 |
| Trung Quốc | 67 |
| Nhật Bản | 8 |
| Anh | 8 |

Danh sách từng mốc và ảnh: `viet-nam.json`, `nuoc-ngoai.json`. Trạng thái `da-gan` hoặc `can-tim-them`. Trường `da_loai` ghi tệp đã xem và bỏ, để lần dò sau không chọn lại.

## Các đợt

**Tiến độ 27/12/2026:** đợt 1 và 2 đã gắn ảnh cho 126 mốc Việt Nam, dùng 74 ảnh mới và ảnh có sẵn. 24 ảnh bị loại sau khi xem. Còn 86 mốc Việt Nam cho đợt 4.

Đợt 3 đã gắn ảnh cho 131 trên 172 mốc nước ngoài. 41 mốc để trống vì chưa có ảnh khớp hoặc nguồn chưa chắc.

Đợt 4 dò lại 86 mốc Việt Nam, gắn được 18 mốc. 68 mốc còn lại đã dò hai lượt mà chưa có ảnh khớp với giấy phép mở.

| Đợt | Việc | Số mốc | Ai làm |
|---|---|---|---|
| 1 | Gắn ảnh đã có trong kho cho mốc cùng triều, cùng di tích | 39 | Script, không cần subagent |
| 2 | Tải 98 ảnh mới, xem từng ảnh, viết chú thích, gắn vào mốc Việt Nam | 123 | Script tải và nén; Sonnet xem ảnh, viết chú thích; phiên chính duyệt |
| 3 | Dò và thêm ảnh cho Thế giới, Trung Quốc, Nhật Bản, Anh | 172 | Haiku dò; Sonnet xem ảnh |
| 4 | Xử lý các mốc Việt Nam còn thiếu | 86 | Haiku dò thêm một lượt; phần còn lại chờ người dùng chọn cách |

Mỗi đợt một PR riêng. Đợt 2 chia lô khoảng 25 ảnh.

## Quy tắc chọn ảnh

- Chỉ nhận Public domain, CC0, CC BY, CC BY-SA. Ghi tác giả, giấy phép, trang nguồn vào `data/photos.json` và `CREDITS.md`.
- Ưu tiên di tích, hiện vật, tư liệu gốc. Chân dung vẽ về sau phải ghi "hình dung của đời sau".
- Chú thích nói đúng thứ có trong ảnh. Ảnh chụp ngày nay ghi rõ là ngày nay.
- Không dùng biển tên phố, ảnh trùng tên, ảnh không rõ chụp gì. Thà để trống.
- Mốc hiện đại, biển đảo, biên giới: người dùng duyệt từng ảnh trước khi đăng.

## Từng ảnh phải qua

1. Script kiểm tra tệp tồn tại, kích thước, giấy phép.
2. Sonnet mở ảnh, xác nhận đúng nội dung, không có chữ hay cờ gây hiểu sai.
3. Nén WebP rộng 800px và 200px, dung lượng trung bình khoảng 56 KB mỗi ảnh lớn.
4. `build.mjs`, `verify.mjs`, xem thử trên máy tính và điện thoại.

## Bài học khi dò

Khi Commons quá tải, API trả lỗi kèm mã 200. Công cụ phải coi đó là lỗi và thử lại, không ghi "không có ảnh". Dò từng yêu cầu một, không chạy nhiều subagent tìm song song.
