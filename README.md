# Sử Việt

Sử Việt là dự án cộng đồng giúp người học khám phá lịch sử Việt Nam trên dòng thời gian tương tác, kết nối các triều đại, nhân vật, sự kiện và văn hóa Việt Nam với lịch sử thế giới.

[Mở Sử Việt](https://thachpv91.github.io/su-viet/) · [Checklist kiểm chứng dành cho AI Agent](AGENTS.md)

[Hướng dẫn đóng góp thủ công hoặc bằng AI](CONTRIBUTING.md) · [Bản nháp mẫu](examples/cai-cach.json)

Mở index.html trực tiếp. Thêm #viet-nam vào URL để xem sáu dòng chủ đề. GitHub Pages dùng thư mục docs trên nhánh main. Chạy `node verify.mjs && node build.mjs --pages` và kiểm tra thay đổi trong docs trước khi phát hành. Góp ý trên Pages được gửi công khai qua GitHub Issues.

## Thống kê truy cập Google Analytics

Chỉ bản GitHub Pages (`node build.mjs --pages`) chèn Google Tag Manager `GTM-M35LSCDF`. Luồng GA4 của Sử Việt có mã đo lường `G-2BD1XQVKPR`. Sau khi phát hành, mở trang và xem báo cáo **Thời gian thực** trong [Google Analytics](https://analytics.google.com/). Nếu chưa có dữ liệu, kiểm tra thẻ Google trong [Tag Manager](https://tagmanager.google.com/) đã được xuất bản và trỏ đúng luồng.

## Giấy phép và sử dụng tại trường học

**Giáo viên và học sinh được dùng Sử Việt miễn phí trong lớp, kể cả ở trường tư có thu học phí.** Bạn có thể trình chiếu timeline, in phiếu học tập, chuyển thể phần thuyết minh thành bài giảng và chia sẻ trên hệ thống nội bộ của trường. Không cần xin phép từng lần.

| Thành phần | Điều khoản |
| --- | --- |
| Mã nguồn, giao diện phần mềm và công cụ | [PolyForm Noncommercial 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.md) cho phép sử dụng phi thương mại và các trường hợp được liệt kê, gồm cơ sở giáo dục bất kể nguồn tài trợ. |
| Nội dung nguyên gốc của Sử Việt | [CC BY-NC 4.0](LICENSES/CC-BY-NC-4.0.txt) cho phép chia sẻ và chuyển thể phi thương mại có ghi công. [Mục 3 của LICENSE](LICENSE) cấp thêm quyền dạy và học tại trường. |
| Ảnh, bản đồ nền, tác phẩm và tư liệu của bên thứ ba | Xem [ghi công](CREDITS.md) và điều kiện tại nguồn từng mục. Quyền bổ sung cho trường học chỉ áp dụng cho nội dung mà dự án có quyền cấp phép. |

Ví dụ ghi công khi soạn phiếu học tập

> Chuyển thể từ [Sử Việt](https://thachpv91.github.io/su-viet/) · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) · Đã rút gọn và bổ sung câu hỏi.

Ghi thêm tên tác giả, đường dẫn bài gốc và thông báo quyền nếu có. Việc bán riêng học liệu hoặc tích hợp vào sản phẩm thương mại bán cho trường nằm ngoài quyền giảng dạy bổ sung. Xem [LICENSE](LICENSE) và [liên hệ dự án](https://github.com/thachpv91/su-viet/issues) nếu cần xin phép riêng.

## Soạn và xem thử

1. Trong bảng chi tiết, chọn **Xuất bài JSON**. Giữ mã id để sửa bài, tăng revision và đặt status thành draft. Với bài mới, dùng id số chưa từng cấp và revision 1.
2. Chạy `node build.mjs bai-sua.json`. Mở draft.html để xem bản ghép thử. Lệnh này giữ nguyên dữ liệu và trang chính.
3. Sau khi kiểm tra nguồn và nhận phê duyệt, người quản lý cập nhật bản ghi trong data/history.json, chuyển status thành published, lưu bản cũ và chạy `node build.mjs`. Lệnh này bỏ draft, giữ sample và published. Trang chia sẻ cần triển khai lại từ index.html. Không đưa draft.html lên máy chủ.

## Quy ước

- src/template.html chứa giao diện. art.jpg chứa sáu ô tranh, đánh số từ 0. Mỗi bản ghi dùng văn bản thuần và liên kết HTTPS.
- country lần lượt là 0 Việt Nam, 1 thế giới, 2 Trung Quốc, 3 Nhật Bản, 4 Anh. start và end trùng nhau với mốc đơn. Với triều đại và vua, khoảng tính từ start đến trước end. Năm của nhân vật là mốc hoạt động tiêu biểu.
- work chứa title, author, url và authorId nếu có bài nhân vật. Tác phẩm chưa xác định năm nằm trong undatedWorks của triều đại. sources gồm các cặp label và url. Trường events, politics, people là đoạn dẫn của từng mục.
- Một mốc được dùng lại trên timeline, trong bảng và thẻ. Nhóm Sự kiện và Nhân vật tạo các nút mốc chính. Dữ liệu chỉ minh họa, chưa được chuyên gia duyệt.
- Đây là quy trình tệp cục bộ. Khi chuyển sang wiki, lưu phiên bản bất biến theo id và revision, tách người viết và người duyệt, lưu lý do sửa cùng nguồn và chỉ trả bản đã duyệt cho độc giả. Hiện chưa có đăng nhập, duyệt trực tuyến hay lưu lịch sử tự động.

## V4 · Góp ý

Xem PLAN.md. Trang quản lý ở /admin, dùng danh tính do Sites xác thực, D1 gắn tên DB và biến bí mật HISTORY_OWNER_EMAIL. Dữ liệu người dùng không nằm trong gói trang. Chạy node build.mjs rồi node feedback/package.mjs để tạo Worker trong sites/su-viet-v4/.sites-checkout. Chạy node feedback/test.mjs với Node 22 có node:sqlite để kiểm tra quyền trên dữ liệu tạm. Không triển khai máy chủ kiểm thử. Các migration tiếp theo cần tệp số mới trong drizzle của checkout. Bản HTML cục bộ chỉ liên kết tới biểu mẫu trực tuyến.

## V5 · Dữ liệu và điện thoại

Mở #viet-nam để học theo sáu chủ đề, #the-gioi hoặc #trung-quoc để so sánh với Việt Nam. Mặc định điện thoại ưu tiên Việt Nam. Bấm tên dòng để xem toàn bộ các mốc, kể cả những mục quá gần để đặt thành thẻ. Nút Ôn tập chọn các khoảng năm gợi ý theo chủ đề, không phải mục lục chính thức của một bộ sách.

Tệp chuẩn để sửa là data/history.json. Các tệp khác trong data lưu dữ liệu nghiên cứu ban đầu, không được nạp tự động. Số âm là năm trước Công nguyên. Mốc đầu 16.000 TCN để minh họa, không phải niên đại bắt đầu của lịch sử loài người. Trục giản lược theo năm, bỏ nhãn năm 0. approximate là niên đại ước lệ, ongoing cho phép lấy cả mốc cuối năm hiện tại. closesPeriod đưa sự kiện chuyển tiếp vào cả giai đoạn liền trước. Các trường short là nhãn ngắn cho màn hình hẹp.

Mỗi mục có sources. Kiểm tra nội dung và giấy phép từng nguồn trước khi công nhận bài đã duyệt. Các bản ghi vẫn mang trạng thái sample, không đại diện cho nội dung đã được bộ hoặc hội đồng chuyên môn phê duyệt. Không dùng Wikipedia làm nguồn lịch sử. Liên kết Wikisource để đọc thêm tác phẩm.

Xây lại bằng node build.mjs rồi node verify.mjs để kiểm tra trục và siêu dữ liệu nguồn. Lệnh kiểm tra không kiểm chứng nội dung từng URL. Tiếp theo node feedback/package.mjs và node feedback/test.mjs. Checkout triển khai hiện hành là sites/su-viet-v5/.sites-checkout. Trang trực tuyến giữ nguyên kho góp ý D1.

## V7
Dữ liệu gốc trong data/history.json. Các tệp data/depth-*.json bổ sung hồ sơ, quan hệ, diễn biến. Dùng mã của bài hiện có làm id lược đồ và mã giai đoạn làm period. Các khóa liên kết cần giữ ổn định khi sửa bài. Khi thay đổi tọa độ hay thứ tự mốc, chạy python3 scripts/maps.py với Shapely 2 từ thư mục gốc rồi node build.mjs và node verify.mjs. Nền Natural Earth đã cắt vùng trong scripts/ne-crop.json chỉ dùng để định hướng. Nguồn và quyền dùng ảnh trong data/photos.json và CREDITS.md. Ảnh p và t cùng mã dùng cho bản lớn và bản xem trước.
