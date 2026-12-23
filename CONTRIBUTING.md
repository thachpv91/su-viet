# Cùng viết Sử Việt

Trước khi soạn bằng AI, yêu cầu trợ lý đọc [checklist kiểm chứng](AGENTS.md) và trả về bảng đối chiếu từng nhận định.

Bạn có thể gửi một sửa đổi nhỏ, một mốc mới hoặc một nguồn tư liệu. Mỗi đề xuất nên tập trung vào một vấn đề. Dùng AI hay tự viết đều cần người kiểm tra nguồn trước khi công bố.

## Dùng AI để soạn đề xuất

Mở Issue theo mẫu **Đề xuất tư liệu** hoặc chuẩn bị Pull Request nếu bạn quen Git. Dán yêu cầu sau vào trợ lý AI cùng nguồn mà bạn có quyền chia sẻ.

> Tôi đang đóng góp cho Sử Việt. Chủ đề […] và nguồn […].
> Đọc nguồn, nêu tên cơ quan, đường dẫn và vị trí đoạn làm căn cứ cho từng mốc. Nếu không đọc được, nói rõ và dừng ở phần chưa kiểm chứng. Phân biệt ngày xảy ra, thời gian trị vì và bối cảnh liên quan. Nêu các cách định niên đại khác nhau nếu có. Viết lại bằng tiếng Việt dễ hiểu, tóm tắt 2–3 câu. Trả về tên, năm, loại, dòng lịch sử, tóm tắt, nguồn, điểm cần người duyệt xác minh.
> Nếu có mã nguồn, đọc AGENTS.md, CONTRIBUTING.md và examples/cai-cach.json. Tìm bản ghi trùng trước. Tạo riêng bai-sua.json theo mẫu với status draft. Chạy node build.mjs bai-sua.json và báo kết quả. Không sửa dữ liệu chính, tự duyệt hay tự đăng.

Mở từng liên kết và so lại từng năm, nhân vật, địa danh với bản gốc. Ghi rõ phần AI hỗ trợ và phần bạn đã kiểm tra. Không gửi khóa truy cập hoặc thông tin cá nhân cho AI. AI không được dùng làm nguồn sử liệu.

## Tự soạn

Trong Issues chọn **Đề xuất tư liệu**. Điền nội dung hiện tại, nội dung đề nghị, năm, lý do và nguồn. Ví dụ, tiền giấy năm 1396 thuộc cuối thời Trần nhưng cần dẫn từ bài nhà Hồ. Không cần biết lập trình. Nếu tự làm bản nháp, làm theo các bước dưới đây.

## Xem thử và gửi Pull Request

1. Dùng Node.js 22. Chạy `node build.mjs examples/cai-cach.json`, mở draft.html. Ví dụ này thử sửa tóm tắt bài 168 và giữ nguyên bản chính.
2. Sao chép mẫu thành bai-sua.json. Khi sửa, lấy đủ các trường của bản hiện tại, giữ id và tăng revision. Bài mới dùng id chưa có trong data/history.json và data/buddhism-v13.json, revision 1. Mốc đơn có start bằng end. Đặt status là draft.
3. Chạy `node build.mjs bai-sua.json`. Kiểm tra draft.html trên điện thoại và máy tính, cả khi so sánh và xem chi tiết. Kiểm tra mốc xuất hiện đúng năm và nguồn mở được.
4. Gửi tệp JSON trong thư mục proposals với tên riêng qua Pull Request. Không gửi HTML sinh tự động. Có thể dán JSON vào Issue nếu chưa quen Git.

## Người duyệt

Ưu tiên sử liệu, bảo tàng, cơ quan nghiên cứu, tài liệu giáo dục và ấn bản có chú giải. Đối chiếu nguồn độc lập khi có tranh luận. Wikipedia dùng để tìm đầu mối. Với ảnh, bản đồ và video cần ghi tác giả, nguồn và quyền sử dụng. Không sao chép nguyên bài.

Người duyệt kiểm tra nguồn, ngày, trùng lặp, quyền sử dụng và ghi nhận quyết định trên Issue hoặc Pull Request. Khi được duyệt, người quản lý kiểm tra lại id và revision, cập nhật đúng tệp dữ liệu, đặt published, chạy `node build.mjs && node verify.mjs` và xem lại trang trước khi phát hành. Việc gửi bản nháp không tự thay đổi trang công khai.

## Quyền đối với đóng góp mới

Khi gửi mã hoặc nội dung nguyên gốc để tích hợp, hãy xác nhận bạn có quyền
cấp phép phần đó theo [giấy phép phi thương mại của Sử Việt](LICENSE).
Bạn vẫn giữ quyền với phần mình sáng tạo. Nêu riêng thành phần của bên thứ
ba cùng tác giả, nguồn, giấy phép và điều kiện sử dụng. Người duyệt cần
kiểm tra tính tương thích trước khi nhận. Việc gửi góp ý không chuyển giao
quyền sở hữu hay mặc nhiên cho phép dùng thương mại.
