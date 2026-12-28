# Báo cáo đợt 2 (đêm 27 rạng 28/12/2026)

**Trạng thái: BẢN NHÁP, CHỜ XÉT DUYỆT.** Chưa được người có chuyên môn thẩm định. Từ ngày 28/12/2026, 99 bài hiện trên trang công khai với nhãn bản nháp (xem cuối báo cáo). 110 bài đủ căn cứ để trình duyệt, 77 bài chờ chuyên gia, 7 bài cần bổ sung nguồn.

194 bài đọc nháp, khoảng 66.000 chữ, từ thời tiền sử đến năm 1945. Mỗi bài kèm một hồ sơ căn cứ. Tất cả do AI (subagent Sonnet) soạn, chưa người nào thẩm định.

- Nguồn chính: SGK Lịch sử và Địa lí 6–9, Lịch sử Việt Nam của Viện Sử học tập 1–9, Đại Việt sử ký toàn thư, Bảo tàng Lịch sử Quốc gia.
- Người soạn tự kết luận: 110 đủ căn cứ để trình duyệt, 77 chuyển chuyên gia, 7 cần bổ sung nguồn (107, 67, 33, 313, 189, 193, 229).
- 95 bài chưa công khai không có `visibility`. Xem toàn bộ bằng `node build.mjs proposals/bai-doc/dot-2.json` rồi mở `draft.html`.

Nhật ký chi tiết: [soát lần hai](soat-lan-hai-dot-2.md), [duyệt câu chữ](duyet-cau-chu-dot-2.md).

## Đã kiểm tra

- Kiểm tra máy cả lô: cấu trúc, dẫn nguồn từng đoạn, liên kết ngoài, cụm chép trùng 9 chữ, độ dài. Còn 3 cảnh báo chấp nhận được (tên cơ quan, tên chỉ thị, hai vua ở ngôi rất ngắn).
- `build` và `verify` đạt. Mở thử vài bài trên trình duyệt, có lược đồ.
- Soát lần hai (sáng 28/12): xem mục dưới.
- Chữ trong sách chủ yếu lấy từ bản nhận dạng tự động. Chỉ một số trang có số liệu đáng ngờ được so với ảnh trang.
- Bài 86 từng bị bài 311 trùng tên ghi đè, đã khôi phục.

## Soát lần hai

14 subagent Sonnet khác với người soạn so từng câu của 194 bài với trang nguồn. Phiên chính duyệt nhật ký sửa, tự tra lại các lỗi nặng và đọc nốt những trang người soát để lại.

- 115 bài có thay đổi, 79 bài giữ nguyên. Nhật ký có 164 dòng sửa: 30 sai, 47 nói quá nguồn, 54 dẫn nguồn hoặc số trang, 33 câu chữ. Sau đó phiên chính sửa thêm 3 chỗ (324, 328, 240).
- Lỗi nặng: thư vua Tống bị viết ngược (84), nghề đá sau Phùng Nguyên phát triển thay vì thu hẹp (103), người già đều được miễn thuế (315), người thiếu tín bài bị phạt thay vì dân xã (328), Khải Định lên ngôi sau khi Duy Tân bị đày (339), gán lời bình của Toàn thư cho Ngô Sĩ Liên (31, 65, 66), "những người yêu nước" thay cho Đảng ở Đông Dương Đại hội (246).
- Khảo sát Hoàng Sa (195): không đổi chữ, chỉ thêm nguồn cho hai đoạn.
- 330 liên kết tới sách Viện Sử học đều mở đúng khoảng trang đã ghi (cho phép lệch một trang).
- Kết luận hồ sơ không đổi: 110 đủ căn cứ, 77 chuyển chuyên gia, 7 cần bổ sung nguồn.
- Cả hai lần đều do AI làm. Chưa có người thẩm định.

## Đã quyết định (28/12/2026)

1. Lý Nhân Tông (66): bài chính không kể chuyện Dương Thái hậu, chỉ ghi ở chú thích đánh số cuối trang.
2. Lê Thái Tổ (72): chuyện Trần Nguyên Hãn, Phạm Văn Xảo chỉ ghi ở chú thích. Bài Lê Lợi (173) sửa theo cho khớp.
3. Khởi nghĩa Tây Sơn (182): bỏ hẳn chuyện Nguyễn Nhạc đánh bạc.
4. Văn tế nghĩa sĩ Cần Giuộc (229): giữ tệp tác phẩm, để trạng thái bản nháp.
5. Nguyễn Tất Thành ra đi (238): theo ngày của Bảo tàng Hồ Chí Minh. Nhận việc 3/6, tàu rời bến 5/6.
6. Nguồn lệch nhau: bài chính theo SGK, rồi Toàn thư; cách ghi khác nằm ở chú thích. Đã áp dụng cho 28 bài: 8, 66, 70, 72, 75, 84, 90, 108, 113, 114, 120, 121, 122, 125, 126, 127, 172, 173, 174, 178, 188, 192, 238, 239, 245, 254, 350, 1420.

7. Câu chữ về chết chóc, tàn ác: người dùng duyệt từng bài, 46 bài làm nhẹ, 3 bài giữ nguyên (38, 125, 171). 12 bài trong số đó có thêm chú thích.

Cách ghi chú thích trong tệp bài: khối `text` có `notes: ["c1"]`, cuối bài có `footnotes: [{id, text, refs}]`. `build.mjs` kiểm tra số thứ tự và nguồn.

Còn lệch với bản ghi: Tôn Thất Thuyết (1420) trên trục thời gian ghi năm sinh 1839, bài theo SGK ghi 1835. Bài đăng từ đợt trước chưa chuyển sang chú thích, ví dụ Khúc Hạo (128), Dương Đình Nghệ (130), Phòng tuyến Như Nguyệt (89).

## Nguồn lệch nhau đáng chú ý

| Mốc | Chỗ lệch |
|---|---|
| Âu Lạc (108) | Lập nước khoảng 208 TCN (SGK) hay 257 TCN (Toàn thư) |
| Mai Thúc Loan, Phùng Hưng (125, 126) | 713 hay 722; cầm quyền 7, 9 hay 11 năm |
| Vạn Xuân (121) | Mất năm 602 hay 603; nơi đóng đô |
| Hội thề Đông Quan (172) | 10/12 (SGK) hay 16/12 |
| Khôi phục nhà Lê (174) | Lên ngôi ở Thanh Hóa (SGK) hay Ai Lao (Toàn thư, Viện Sử học) |
| Ngọc Hồi – Đống Đa (188) | Quân Thanh 29 vạn hay 20 vạn |
| Đà Nẵng (228) | 2.500 hay hơn 3.500 quân |
| Nguyễn Tất Thành ra đi (238, đã chọn Bảo tàng) | Xin việc ngày 5/6 (SGK) hay nhận việc 3/6, tàu rời bến 5/6 (Bảo tàng Hồ Chí Minh) |
| Yên Thế (239) | Ngày mất của Đề Thám: tập 6 và tập 7 ghi khác nhau |
| Xô viết Nghệ – Tĩnh (245) | Hưng Nguyên: 217 hay 250 người chết |

Chi tiết nằm trong cột "Điểm chưa rõ" của từng hồ sơ.

## Dữ liệu trang có thể sai (chưa sửa)

- 1410 Trưng Nhị kết thúc năm 40, trong khi bà mất năm 43. 246 "Phong trào dân chủ 1936–1939" chỉ đặt năm 1936.
- 106, 107, 112: văn hóa kéo dài nhiều thế kỷ nhưng chỉ đặt một năm.
- Lược đồ 177 ghi Mạc Mậu Hợp bị bắt năm 1592, sử chép đầu 1593. Lược đồ 178 dùng tên cũ Quảng Bình. Mốc 239 ghi Yên Thế thuộc Bắc Giang, SGK 2026 ghi Bắc Ninh.
- Minh Mạng (1840), Đồng Khánh (1888) kết thúc theo âm lịch; dương lịch là 1841, 1889. Lê Huyền Tông, Lê Gia Tông tính theo niên hiệu.
- Vài trang nguồn có lỗi: SCOV (nhà Hồ, Dương Nhật Lễ, Trần Anh Tông, Ngô Xương Văn), Bảo tàng (Đại đồn Chí Hòa ghi 25-10-1861).
- Nguồn kèm bản ghi nên thay: 3, 54, 92, 171.

## Chưa làm

- Nhật ký trong tù (248), Võ Nguyên Giáp (251), Hồ Chí Minh (380), Nam Bộ kháng chiến (255), Bình dân học vụ (360).
- Toàn bộ mốc từ 1945 đến nay và các mốc riêng về Bác Hồ, Đại tướng Võ Nguyên Giáp (ID 1700–1749).

## Bổ sung ngày 28/12/2026

- Thêm 43 chú thích cuối trang vào 39 bài: nguồn ghi khác nhau, chỗ mới có một nguồn, chỗ chưa đối chiếu được và nhận xét của người soạn. AI viết, chưa được duyệt từng câu.
- Làm nhẹ thêm 6 câu, người dùng đã duyệt. Xem `duyet-cau-chu-dot-2.md`.
- Đề nghị để sau 11 bài về chiến tranh, lãnh thổ, hiệp ước khi công khai: 3, 171, 176, 178, 185, 220, 228, 230, 310, 335, 1424.

## Công khai 99 bài (28/12/2026)

Theo yêu cầu của chủ dự án, 99 bài kết luận "đủ căn cứ" được hiện trên trang công khai. Các bài vẫn ở trạng thái `draft`: chủ dự án chưa đọc duyệt từng bài và chưa có người chuyên môn thẩm định. 95 bài còn lại của đợt 2, gồm 11 bài nêu ở trên, chưa công khai.

ID: 0, 1, 2, 28, 29, 30, 34, 35, 36, 39, 44, 52, 53, 54, 63, 64, 66, 69, 70, 71, 77, 78, 83, 84, 85, 86, 93, 95, 100, 102, 103, 104, 105, 106, 109, 110, 111, 114, 115, 116, 117, 119, 122, 124, 127, 161, 162, 168, 169, 174, 175, 179, 180, 182, 186, 187, 191, 192, 194, 197, 221, 222, 223, 231, 232, 234, 235, 236, 237, 246, 249, 250, 252, 300, 301, 302, 303, 306, 307, 308, 309, 311, 314, 315, 316, 317, 319, 320, 321, 322, 323, 324, 325, 327, 328, 338, 1410, 1422, 1625.
