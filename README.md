<p align="center">
  <img src="public/favicon.svg" width="72" alt="" />
</p>

<h1 align="center">IUHaha</h1>

<p align="center">
  Xếp thời khóa biểu cho sinh viên Trường Đại học Quốc tế (IU, ĐHQG-HCM).<br/>
  Copy bảng môn học từ Edusoft, dán vào, xem mọi thời khóa biểu không trùng giờ.
</p>

<p align="center">
  <a href="https://iuhaha.tuantu.workers.dev"><b>iuhaha.tuantu.workers.dev</b></a>
  ·
  <a href="https://iuhaha.tuantu.workers.dev/docs">Hướng dẫn</a>
</p>

---

IUHaha là bản làm lại của [IUGen 2](https://github.com/Khoa-bit/IUGen2) do Nguyễn Anh Khoa viết, cùng Hồ Nguyễn Phương Anh. Bản này đọc được bảng môn học hiện tại của Edusoft, sửa nhiều lỗi xếp lịch và làm mới giao diện.

Không cần đăng nhập, không có máy chủ. Mọi thứ chạy trong trình duyệt của bạn.

## Cách dùng

1. Vào [Edusoft](https://edusoftweb.hcmiu.edu.vn), mục **Đăng ký môn học**, lọc ra môn cần học.
2. Bôi đen từ ô **Mã MHBĐ** của dòng đầu tới ô **TG học** của dòng cuối, rồi Ctrl+C.
3. Dán vào ô trên IUHaha. Các lớp được thêm ngay, lớp hết chỗ tự bỏ chọn.
4. Lọc điều kiện, xem các phương án, bấm **Chọn TKB này**.
5. Xuất ra ảnh PNG, lịch `.ics`, bản in/PDF, hoặc lưu `.json` để làm tiếp.

<p align="center">
  <img src="public/Guide_1.png" width="80%" alt="Bảng môn học trên Edusoft được bôi đen từ Mã MHBĐ tới TG học" />
</p>

## Có gì khác IUGen 2

**Đọc đúng bảng Edusoft hiện tại**

- Hiểu cột CL "Hết": lớp hết chỗ có nhãn đỏ và không được chọn sẵn.
- Bỏ qua nhóm thi EX, vì nhóm này không có lịch học.
- Đọc được các môn có cột TH trống ở mọi buổi, ví dụ Workshop 1.
- Đọc được cả bảng copy từ Chrome/Edge lẫn Firefox.

**Xếp lịch chính xác hơn**

- So cả cột **TG học**. Hai lớp cùng giờ nhưng ở hai nửa học kỳ khác nhau thì không bị tính là trùng.
- Một lớp không bao giờ tự trùng với chính nó. Ví dụ Web Application Development học Thứ Tư tiết 1–4, riêng một tuần học tiết 1–5.
- Trên bảng TKB, những tiết chỉ học vài tuần được tô sọc và ghi rõ ngày.
- Có hai bộ lọc: **Không học liền 2 môn** và **Ngày trống tối thiểu**.

**Cảnh báo chạy cơ sở**

| Phòng | Ở đâu |
| --- | --- |
| `A1.109`, `A2.208`, `QTA1.204`, `LA1.608` | Cơ sở chính |
| `L.201`, `L201` | Thư viện Trung tâm, cách trường khoảng 2 km |
| `C.410`, `C401` | Viện Môi trường và Tài nguyên, cách trường khoảng 2 km |

- Hai buổi học liền tiết, cùng ngày, ở hai cơ sở khác nhau thì IUHaha báo trên bảng TKB và đánh dấu ⚠ ở phương án đó. Giữa hai tiết chỉ nghỉ 5–10 phút, không đủ để đi 2 km.
- Bộ lọc **Tránh chạy cơ sở** ẩn hẳn những phương án này.
- Mã phòng được tô màu theo cơ sở, và lịch `.ics` ghi kèm tên cơ sở.

**Không mất dữ liệu**

- Tự lưu trong trình duyệt. Lỡ tải lại hay đóng trang thì mở lại vẫn còn nguyên.
- Có link chia sẻ danh sách lớp, và tệp `.json` để nhập lại.
- Tuần add-drop, khi Edusoft hiện giảng viên, chỉ cần dán lại bảng. Lớp cũ được cập nhật giảng viên và chỗ trống mà vẫn giữ lựa chọn của bạn.

**Dễ dùng hơn**

- Giao diện tiếng Việt và tiếng Anh.
- Có tooltip giải thích từng cột và từng nút.
- Dùng được trên điện thoại.
- Có trang hướng dẫn kèm bảng giờ các tiết.

## Chạy trên máy

Cần Node.js 18 trở lên và Yarn.

```bash
yarn install
yarn dev            # http://localhost:3000
yarn test           # Jest, chế độ watch
yarn lint
```

### Triển khai

IUHaha được xuất thành web tĩnh (`next export` ra thư mục `out/`) và chạy trên [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/), cấu hình trong `wrangler.jsonc`.

```bash
yarn export             # build ra out/
npx wrangler deploy     # đưa lên Cloudflare
```

## Cấu trúc

```
lib/classInput.ts     đọc bảng dán từ Edusoft
lib/schedule.ts       tạo mọi phương án không trùng giờ
lib/campus.ts         nhận diện cơ sở theo mã phòng, tìm lần chạy cơ sở
lib/board.ts          gộp các buổi của một lớp để vẽ bảng TKB
lib/ics.ts            xuất lịch .ics
lib/workspace.ts      lưu và nhập .json
lib/i18n.tsx          chữ tiếng Việt và tiếng Anh
components/planner/   giao diện xếp lịch
pages/docs/           trang hướng dẫn
__tests__/            test cho lib/
```

## Ghi công

- [IUGen](https://github.com/Khoa-bit/IUGen) và [IUGen 2](https://github.com/Khoa-bit/IUGen2): Nguyễn Anh Khoa, cùng Hồ Nguyễn Phương Anh.
- Bản làm lại IUHaha: Phạm Hoàng Tuấn Tú.

IUHaha không phải công cụ chính thức của Trường Đại học Quốc tế. Hãy kiểm tra lại trên Edusoft trước khi đăng ký.

Mã nguồn theo giấy phép [MIT](LICENSE).

---

### English

IUHaha is a timetable planner for students of the International University (VNU-HCM), remade from [IUGen 2](https://github.com/Khoa-bit/IUGen2). Copy the course table from Edusoft and paste it in to see every clash-free timetable.

It reads the current Edusoft layout, compares class date ranges, and warns about back-to-back classes on different campuses. It autosaves in the browser and exports to PNG, `.ics`, print/PDF or `.json`. It is a static site with no backend: all data stays in your browser.
