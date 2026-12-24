# Cùng viết Sử Việt

**Góp ý giao diện** · [Mở Issue](https://github.com/thachpv91/su-viet/issues/new?template=ui.md), mô tả trải nghiệm của bạn rồi bấm gửi. Góp ý hiển thị công khai, hãy che thông tin riêng tư trong ảnh chụp màn hình.

**Bổ sung sử liệu** · Mỗi Pull Request nên tập trung vào một vấn đề. Nếu chỉ muốn gửi một nguồn hoặc báo một mốc có thể sai, bạn cũng có thể [gửi tư liệu qua Issue](https://github.com/thachpv91/su-viet/issues/new?template=history.md).

## Tạo bản sao để làm việc

[Fork dự án](https://github.com/thachpv91/su-viet/fork) và giữ tên kho là `su-viet`. Cài Git và Node.js 22. Thay `TEN_GITHUB` bằng tên tài khoản của bạn rồi chạy các lệnh sau.

```sh
git clone https://github.com/TEN_GITHUB/su-viet.git
cd su-viet
git switch -c bo-sung-su-lieu
```

<a id="nhan-viec"></a>

## Tìm và nhận việc với agent

Cài GitHub CLI (`gh`), chạy `gh auth login` cho github.com và đồng bộ fork trước khi tìm việc. Mọi fork đều kiểm tra Issue và Pull Request đang mở ở `thachpv91/su-viet`.

| Lệnh | Kết quả |
| --- | --- |
| `node agent.mjs` | Tối đa 12 việc từ các nhóm khác nhau và các Issue, PR đang mở |
| `node agent.mjs --search "Hồ Quý Ly"` | Lọc theo tên để xem các bài liên quan |
| `node agent.mjs --all --json` | Danh sách đầy đủ cho agent xử lý |
| `node agent.mjs --offline` | Xem dữ liệu trên máy khi thiếu mạng hoặc gh. Chưa xác định việc còn trống |
| `node agent.mjs claim ID` | Thay ID bằng mã việc, kể cả tiền tố new- nếu có. Tạo Issue công khai hoặc tiếp tục việc của chính bạn và in hướng dẫn cho agent |
| `node agent.mjs --kind contribute --all` | Các mốc còn việc trong “Cùng đóng góp” |
| `node agent.mjs --kind draft --all` | Bản nháp cần đối chiếu nguồn, kể cả bản chưa hiện công khai |
| `node agent.mjs --period "Nhà Trần" --all` | Việc theo thời kỳ |
| `node agent.mjs --country "Nhật Bản" --all` | Việc theo dòng lịch sử |
| `node agent.mjs --kind new --all` | Chỉ tìm đầu mối cho bài mới |
| `node agent.mjs --kind review --level dễ` | Lọc bài mẫu theo độ khó ước tính (dễ, vừa, khó) |
| `node agent.mjs show ID` | Xem chi tiết trên máy, gồm mã bài liên quan, đoạn dẫn và URL nếu có. Không nhận việc |
| `node agent.mjs check-pr` | So sánh các Pull Request đang mở ở kho gốc |

### Công cụ tìm bài còn thiếu thế nào?

Mỗi lần chạy, `agent.mjs` đọc hai tệp dữ liệu chính. [Bộ tìm đầu mối](discovery.mjs) đối chiếu phần Việt Nam với tư liệu trong kho. Dùng `--kind` để chọn một nhóm.

- `author` tìm tên tác giả chưa có liên kết và chưa khớp tên nhân vật hoặc vua.
- `mention` tìm cụm tên theo một số họ thường gặp trong ít nhất hai bản ghi khác nhau, gồm tóm tắt và hồ sơ mở rộng.
- `date` tìm câu mở đầu bằng “Năm …” trong đoạn có dẫn nguồn ở `data/articles/` mà chưa có thẻ sự kiện cùng năm. Mỗi năm gom thành một đầu mối.
- `catalog` so tên, loại và năm với các tệp nghiên cứu early, middle, modern và culture.
- `coverage` tìm chủ đề trống trong giai đoạn dài ít nhất 20 năm, tính từ năm đầu đến trước năm cuối. Năm đầu chỉ dùng để xác định khoảng tìm kiếm.
- `contribute` theo mục “Cùng đóng góp”. Mỗi mốc chưa có bài đọc được duyệt chỉ tính một lần, ưu tiên đối chiếu nháp (`draft`), viết tóm tắt thiếu (`summary`), viết tổng quan thời kỳ (`overview`) hoặc bổ sung chi tiết (`detail`). Một số mốc chỉ cần liên kết hoặc tóm tắt. Trạng thái của bài đọc và của mốc độc lập với nhau. Việc đã được nhận sẽ ẩn khỏi danh sách còn trống.
- `review` lọc riêng các mốc mẫu trong nhóm trên. Độ khó dựa vào loại việc, số nguồn và từ khóa nhạy cảm. Mọi mức đều áp dụng đầy đủ [quy tắc kiểm chứng](AGENTS.md).

Công cụ chỉ quét dữ liệu trên máy và đọc tình trạng công việc từ GitHub. Agent AI thực hiện bước tìm nguồn bên ngoài. Hãy kiểm tra tên khác, niên hiệu, bài liên quan và cả PR chưa gắn mã trước khi viết. Một đầu mối có thể dẫn tới bài đã có hoặc chưa đủ chứng cứ. Nếu tìm được bài mới, chọn ID số chưa dùng cho bản ghi. Mã `new-…` chỉ dùng để phối hợp. Với chủ đề tự tìm ngoài danh sách, mở [đề xuất tư liệu](https://github.com/thachpv91/su-viet/issues/new?template=history.md).

**Tránh làm trùng.** Giữ tiền tố `[SV:ID]` ở đầu tiêu đề Issue và PR. Trong các Issue cùng mã còn hạn, số nhỏ nhất được ưu tiên. Issue hết hiệu lực sau 14 ngày kể từ `updated_at` trên GitHub. Lần quét sau tự bỏ qua lượt giữ chỗ cũ, không đóng Issue. Cập nhật tiến độ trước hạn để gia hạn. Nếu đã hết hạn, kiểm tra xem người khác đã nhận chưa trước khi tiếp tục. PR mở luôn giữ chỗ. Nếu nhận đồng thời, kiểm tra lại sau khi GitHub đồng bộ và đóng Issue trùng của mình.

**Đối chiếu PR.** Khi có PR, CI chạy [bộ so sánh](pr-check.mjs) trên các tệp JSON thay đổi trong `proposals/`. Công cụ cảnh báo nếu trùng mã việc, ID bản ghi, tên đã chuẩn hóa hoặc tóm tắt có tỷ lệ số từ chung trên tổng số từ khác nhau từ 75% (ít nhất 10 từ khác nhau trong bản thứ nhất). Người duyệt xem từng cặp. Công cụ có thể bỏ sót tên khác hoặc cách diễn đạt khác và không tự bác bỏ PR.

**Bàn giao.** Giữ Issue mở trong khi làm. Dùng `prTitle` và `reference` được in khi nhận việc cho tiêu đề và mô tả PR. Khi hoàn tất hoặc muốn nhường việc, ghi kết quả trên Issue và đóng nó. Nếu PR vẫn mở, việc vẫn được giữ. Bài còn trạng thái `sample` sẽ xuất hiện lại khi không còn Issue hoặc PR giữ chỗ.

<a id="soan-bai"></a>

## Soạn bài cùng AI

Mở thư mục vừa tải trong trợ lý AI có thể đọc tệp và chạy lệnh. Thay hai phần trong ngoặc vuông rồi gửi lời nhắc sau.

```text
Tôi muốn bổ sung hoặc sửa [chủ đề] trong Sử Việt.
Tư liệu tôi có quyền chia sẻ là [đường dẫn hoặc tên sách, ấn bản và trang].

Đọc CONTRIBUTING.md, AGENTS.md và examples/cai-cach.json trước khi làm.
Tìm bài trùng theo tên khác, niên hiệu và mốc tương đương.
Mở nguồn gốc và kiểm chứng từng nhận định theo AGENTS.md.
Ghi rõ phần chưa xác minh nếu không đọc được nguồn.
Viết tóm tắt 2–3 câu bằng tiếng Việt, tạo bai-sua.json với status draft.
Nếu tệp đã tồn tại, giữ nguyên và dùng tên mới cho bản nháp này.
Chạy node build.mjs với đường dẫn bản nháp, xem draft.html và báo kết quả.
Trả về bảng đối chiếu, kết luận theo AGENTS.md và phần cần người duyệt kiểm tra.
Không sửa dữ liệu chính, tự duyệt hoặc phát hành.
```

Mở từng liên kết và so lại từng năm, nhân vật, địa danh với bản gốc. Ghi rõ phần AI hỗ trợ và phần bạn đã kiểm tra. Không gửi khóa truy cập hoặc thông tin cá nhân cho AI. AI không được dùng làm nguồn sử liệu.

<a id="gui-bai"></a>

## Xem thử và gửi Pull Request

1. Nếu tự soạn, sao chép [tệp mẫu](examples/cai-cach.json) thành `bai-sua.json`. Nếu AI đã soạn, dùng tệp vừa tạo. Khi sửa bài, giữ đủ các trường và `id` hiện tại, tăng `revision`. Bài mới dùng `id` chưa có trong cả `data/history.json` và `data/buddhism-v13.json`, với `revision` bằng 1. Mốc đơn có `start` bằng `end`. Đặt `status` là `draft`.
2. Chạy `node build.mjs bai-sua.json`. Mở `draft.html` trên máy tính và điện thoại. Kiểm tra vị trí mốc, chế độ so sánh, bài chi tiết và liên kết nguồn.
3. Chọn tên tệp chưa có trong `proposals/`. Ví dụ dưới đây dùng `ten-chu-de.json`. Thay tên tệp trong các lệnh cho khớp với bài của bạn.

```sh
cp bai-sua.json proposals/ten-chu-de.json
node build.mjs proposals/ten-chu-de.json
git add proposals/ten-chu-de.json
git commit -m "Bổ sung bản nháp sử liệu"
git push -u origin bo-sung-su-lieu
```

4. Trên GitHub, mở bản fork và chọn **Compare & pull request**. Chọn nhánh đích `main` của `thachpv91/su-viet`. Chỉ gửi tệp đề xuất, không gửi HTML sinh tự động.
5. Dán bảng đối chiếu và kết luận theo [AGENTS.md](AGENTS.md) vào mô tả. Ghi kết quả xem thử, phần AI hỗ trợ và điều bạn chưa kiểm chứng. Gửi yêu cầu để người duyệt xem xét.

## Người duyệt

Ưu tiên sử liệu, bảo tàng, cơ quan nghiên cứu, tài liệu giáo dục và ấn bản có chú giải. Đối chiếu nguồn độc lập khi có tranh luận. Wikipedia dùng để tìm đầu mối. Với ảnh, bản đồ và video cần ghi tác giả, nguồn và quyền sử dụng. Không sao chép nguyên bài.

Người duyệt kiểm tra nguồn, ngày, trùng lặp, quyền sử dụng và ghi nhận quyết định trên Issue hoặc Pull Request. Khi được duyệt, người quản lý kiểm tra lại id và revision, cập nhật đúng tệp dữ liệu, đặt published, chạy `node build.mjs && node verify.mjs` và xem lại trang trước khi phát hành. Việc gửi bản nháp không tự thay đổi trang công khai.

## Quyền đối với đóng góp mới

Khi gửi đóng góp để tích hợp, hãy xác nhận bạn có quyền áp dụng [LICENSE](LICENSE) cho phần nguyên gốc của mình. Mã phần mềm dùng PolyForm Noncommercial 1.0.0. Nội dung dùng CC BY-NC 4.0 cùng quyền giảng dạy bổ sung tại mục 3, bao gồm trường thu học phí. Bạn giữ quyền sở hữu phần mình sáng tạo.

Liệt kê riêng tác giả, nguồn và điều kiện của tư liệu bên thứ ba để người duyệt kiểm tra. Gửi góp ý không chuyển giao quyền sở hữu.
