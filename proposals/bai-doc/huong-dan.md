# Hướng dẫn soạn bài đọc cho từng mốc

Dùng khi soạn hàng loạt. AGENTS.md và CONTRIBUTING.md vẫn là quy tắc gốc.

## Mỗi mốc giao hai tệp

1. `data/articles/<ten-khong-dau>.json`, cùng cấu trúc với `data/articles/nha-ly.json`.
2. `proposals/bai-doc/<ID>-<ten-khong-dau>.md`, bảng căn cứ theo mẫu mục 4 của AGENTS.md, mỗi dòng một nhận định, và kết luận theo đúng các lựa chọn ở đó.

Không sửa tệp nào khác. Không commit, không tạo Issue hay PR.

## Cấu trúc JSON

- `schemaVersion: 1`, `status: "draft"`, `recordId`, `title` (giữ tên bản ghi), `kind` (loại bản ghi), `intro`, `sections`, `sources`, `note`. Không đặt `visibility`. Không đặt `published`.
- `sections[].blocks[]`: `{"type":"text","text":"…","refs":["s1"]}`. Mỗi đoạn phải có `refs`.
- Mốc có lược đồ (ghi trong phần giao việc): đặt `"mapId": <ID>` vào phần kể diễn biến, chỉ một phần.
- Tác phẩm: văn bản nằm ở `data/works/<id>.json`, bài đọc chỉ ghi `{"type":"work","workId":"<id>","refs":["s1"]}`. Bản ghi thời kỳ hoặc tác phẩm trỏ tới bằng `workId`. Chỉ đăng nguyên văn và phiên âm đã đọc được ở nguồn. Phần nghĩa tự soạn, ghi rõ trong `credit` là do Sử Việt soạn, chờ thẩm định. Chỉ đăng bản dịch cũ khi đã xác minh người dịch mất trên 50 năm. Quy tắc chọn nguồn và danh sách tác phẩm ở `proposals/tac-pham.md`.
- `sources[]`: `id`, `label` (cơ quan hoặc tác giả · nhan đề · năm, bản · trang hoặc mục · ngày tra), `url`. Mọi nguồn khai báo đều phải được dùng.
- Không thêm ảnh.

## Độ dài và nội dung

- Khoảng 350–700 chữ, 3–4 phần có tên cụ thể theo nội dung. Ít tư liệu thì viết ngắn, không kéo dài bằng nhận xét chung.
- Mở đầu bằng một cảnh, việc làm hoặc câu hỏi có thật trong tư liệu, 2–3 câu.
- Trả lời được: chuyện gì xảy ra, vì sao, diễn ra thế nào, sau đó ra sao. Với nhân vật: người đó đã làm gì, trong hoàn cảnh nào.
- Có chi tiết cụ thể mà phần tóm tắt chưa có. Không lặp lại nguyên bài của mốc bên cạnh, chỉ nhắc một câu.

## Căn cứ

- Theo lịch sử chính thống Việt Nam: chương trình và SGK, công trình của Viện Sử học, Viện Lịch sử quân sự, Bảo tàng Lịch sử Quốc gia, cơ quan nhà nước chuyên môn, và chính sử như Toàn thư. SGK định hướng chủ đề và mức độ, không cần theo sát câu chữ hay chỉ viết những gì SGK có.
- Tránh nguồn nước ngoài. Nếu cần lấy một chi tiết từ đó, phải đối chiếu lại với SGK và lịch sử chính thức của Việt Nam, ghi cả hai vào hồ sơ. Không đối chiếu được, hoặc trái với các nguồn Việt Nam, thì bỏ. Sử liệu Trung Quốc do công trình Việt Nam dẫn lại thì ghi nguồn là công trình Việt Nam đó.
- Tên người, địa danh quan trọng được chú thích ở `data/ghi-chu.json`. Lời chú thích cũng phải có nguồn Việt Nam. Liên kết Wikipedia trong đó chỉ để đọc thêm, không làm căn cứ.
- Chỉ viết điều đã đọc thấy trong nguồn. Không viết theo trí nhớ. Mở đúng trang để kiểm tra trước khi ghi số trang.
- Trận đánh, thương vong, lãnh thổ: cần hai nguồn độc lập. SGK và một bài báo dựa vào SGK tính là một.
- Các nguồn Việt Nam lệch nhau: theo cách được SGK và công trình nhà nước dùng chung, ghi cách khác vào hồ sơ. Nếu khác biệt đáng để học sinh biết thì nói rõ trong bài.
- Chuyện do sử cũ kể (điềm lạ, lời sấm, đối thoại) phải ghi là sử cũ kể hoặc tương truyền.
- Wikipedia, blog, trang đăng lại không phải nguồn.

## Câu chữ

Viết cho học sinh lớp 6–7 đọc một mình.

- Câu ngắn, nối ý tự nhiên. Từ khó giải thích ngay trong câu, ví dụ “cấm quân, đội quân bảo vệ kinh thành”.
- Dùng người và hành động làm chủ ngữ. Không dùng câu bị động dài, danh từ hóa kiểu “việc tiến hành”.
- Không khẩu hiệu, không lời khen chung như “vô cùng to lớn”, “mốc son chói lọi”, “không chỉ… mà còn”. Kể việc cụ thể để người đọc tự thấy.
- Không câu hỏi tu từ nối tiếp, không đoạn tổng kết lặp ý, không gạch ngang dài.
- Không chép câu của SGK hay sách khác. Diễn đạt lại bằng lời mình.
- Dùng địa danh hành chính như bản SGK 2026.
