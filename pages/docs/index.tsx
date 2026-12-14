import type { NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { CAMPUS_CLASS } from "../../components/planner/RoomTag";
import { Campus } from "../../lib/campus";
import { Lang, useI18n } from "../../lib/i18n";
import {
  formatMinutes,
  getPeriodsEnd,
  getPeriodStart,
} from "../../lib/periods";
import { CanonicalURL } from "../../lib/utils";

interface Step {
  title: string;
  body: string;
  image?: { src: string; alt: string };
}

interface Place {
  campus: Campus;
  name: string;
  rooms: string[];
  body: string;
}

const CONTENT: Record<
  Lang,
  {
    title: string;
    intro: string;
    stepsTitle: string;
    steps: Step[];
    roomsTitle: string;
    places: Place[];
    roomsNote: string;
    addDropTitle: string;
    addDrop: string[];
    faqTitle: string;
    faq: Step[];
    periodsTitle: string;
    periodsNote: string;
    period: string;
    time: string;
    back: string;
  }
> = {
  vi: {
    title: "Hướng dẫn",
    intro:
      "IUHaha đọc đúng bảng môn học bạn copy từ Edusoft, rồi liệt kê mọi thời khóa biểu không trùng giờ. Mọi dữ liệu nằm trong trình duyệt của bạn.",
    stepsTitle: "Năm bước",
    steps: [
      {
        title: "Mở bảng môn học trên Edusoft",
        body: "Vào edusoftweb.hcmiu.edu.vn, mục Đăng ký môn học, lọc theo môn cần học.",
      },
      {
        title: "Bôi đen và copy",
        body: "Bôi đen từ ô Mã MHBĐ của dòng đầu tới ô TG học của dòng cuối, rồi nhấn Ctrl+C (Cmd+C trên Mac). Dính cả dòng tiêu đề cũng không sao.",
        image: {
          src: "/Guide_1.png",
          alt: "Bảng môn học trên Edusoft đã được bôi đen từ ô Mã MHBĐ tới ô TG học",
        },
      },
      {
        title: "Dán vào IUHaha",
        body: "Nhấn vào ô dán và Ctrl+V: các lớp được thêm ngay. Lớp hết chỗ (CL là Hết) được bỏ chọn và gắn nhãn Hết màu đỏ; nhóm EX chưa có lịch được bỏ qua. Lặp lại cho từng môn.",
      },
      {
        title: "Lọc và chọn phương án",
        body: "Bỏ chọn những lớp không muốn học, đặt điều kiện không học liền 2 môn và số ngày trống tối thiểu. Nhấn vào một phương án để xem nó trên bảng bên phải, rồi bấm Chọn TKB này.",
      },
      {
        title: "Mang thời khóa biểu đi",
        body: "Ảnh PNG để gửi bạn bè, Lịch .ics để nhập vào Google Calendar hay Outlook, In / PDF để in, Lưu .json để làm tiếp sau này.",
      },
    ],
    roomsTitle: "Phòng học ở đâu",
    places: [
      {
        campus: "main",
        name: "Cơ sở chính, Trường Đại học Quốc tế",
        rooms: ["A1.109", "A2.208", "QTA1.204", "LA1.608"],
        body: "Phòng bắt đầu bằng A, QTA hoặc LA (phòng lab) đều ở trong trường.",
      },
      {
        campus: "library",
        name: "Thư viện Trung tâm",
        rooms: ["L.201"],
        body: "Phòng bắt đầu bằng L. Cách trường khoảng 2 km.",
      },
      {
        campus: "environment",
        name: "Viện Môi trường và Tài nguyên",
        rooms: ["C.410", "C401"],
        body: "Phòng bắt đầu bằng C. Cách trường khoảng 2 km.",
      },
    ],
    roomsNote:
      "Giữa hai tiết liền nhau chỉ nghỉ 5–10 phút, không đủ để đi 2 km. Khi thời khóa biểu phải chạy cơ sở, IUHaha hiện cảnh báo trên bảng và đánh dấu ⚠ ở phương án đó; bật Tránh chạy cơ sở để ẩn hẳn những phương án này. Mã phòng trong bảng lớp và tên cơ sở trong Lịch .ics cũng được ghi rõ.",
    addDropTitle: "Tuần add-drop",
    addDrop: [
      "Giảng viên trên Edusoft chỉ hiện vào tuần add-drop. Đừng làm lại từ đầu: bấm Nhập .json với tệp đã lưu (hoặc mở lại trang, dữ liệu được tự lưu), rồi dán lại bảng từ Edusoft.",
      "Lớp đã có được cập nhật giảng viên, sĩ số và chỗ còn lại mà vẫn giữ lựa chọn của bạn. Lớp vừa hết chỗ sẽ tự bỏ chọn.",
      "Muốn đổi vài môn: bấm Giữ các lớp này trên thời khóa biểu đã chọn, rồi chọn thêm các nhóm khác của môn cần đổi.",
    ],
    faqTitle: "Câu hỏi thường gặp",
    faq: [
      {
        title: "Dán vào mà báo số cột không khớp?",
        body: "Thường do bôi đen thiếu hoặc thừa ô ở đầu hoặc cuối. Bôi lại từ Mã MHBĐ tới TG học. Chữ đã dán vẫn còn trong ô để bạn thử lại.",
      },
      {
        title: "Vì sao có lớp không xuất hiện?",
        body: "Nhóm EX hoặc lớp chưa có Thứ / Tiết thì không thể xếp vào thời khóa biểu nên được bỏ qua; số lớp bỏ qua được báo ngay khi dán.",
      },
      {
        title: "Hai lớp cùng giờ mà vẫn được xếp chung?",
        body: "IUHaha so cả cột TG học: hai lớp học ở hai nửa học kỳ khác nhau thì không trùng.",
      },
      {
        title: "Link chia sẻ không cập nhật?",
        body: "Khi danh sách quá dài để nằm trong link, hãy dùng Lưu .json và gửi tệp.",
      },
    ],
    periodsTitle: "Giờ các tiết",
    periodsNote:
      "Tiết 50 phút, nghỉ sau tiết 3, 6 và 9. Giờ các tiết tối (13 trở đi) được suy ra theo cùng quy luật.",
    period: "Tiết",
    time: "Giờ",
    back: "Về trang xếp lịch",
  },
  en: {
    title: "Docs",
    intro:
      "IUHaha reads the course table exactly as you copy it from Edusoft and lists every timetable without clashes. All data stays in your browser.",
    stepsTitle: "Five steps",
    steps: [
      {
        title: "Open the course table on Edusoft",
        body: "Go to edusoftweb.hcmiu.edu.vn, open course registration and filter by the course you need.",
      },
      {
        title: "Select and copy",
        body: "Select from the first row's course code to the last row's dates and press Ctrl+C (Cmd+C on a Mac). Including the header row is fine.",
        image: {
          src: "/Guide_1.png",
          alt: "The Edusoft course table selected from the course code cell to the dates cell",
        },
      },
      {
        title: "Paste into IUHaha",
        body: "Click the paste field and press Ctrl+V: the classes are added at once. Full classes (CL shows Hết) are unchecked and marked in red; EX groups without a timetable are skipped. Repeat for each course.",
      },
      {
        title: "Filter and pick an option",
        body: "Uncheck the classes you don't want, set no back-to-back classes and the minimum free days. Click an option to see it on the board, then press Choose this.",
      },
      {
        title: "Take your timetable with you",
        body: "PNG image to share, Calendar .ics for Google Calendar or Outlook, Print / PDF for paper, Save .json to continue later.",
      },
    ],
    roomsTitle: "Where are the rooms",
    places: [
      {
        campus: "main",
        name: "Main campus, International University",
        rooms: ["A1.109", "A2.208", "QTA1.204", "LA1.608"],
        body: "Rooms starting with A, QTA or LA (labs) are on campus.",
      },
      {
        campus: "library",
        name: "Central Library",
        rooms: ["L.201"],
        body: "Rooms starting with L. About 2 km from campus.",
      },
      {
        campus: "environment",
        name: "Institute for Environment and Resources",
        rooms: ["C.410", "C401"],
        body: "Rooms starting with C. About 2 km from campus.",
      },
    ],
    roomsNote:
      "Back-to-back periods have only a 5–10 minute break, not enough to travel 2 km. When a timetable switches campus, IUHaha warns on the board and marks that option with ⚠; turn on Avoid campus moves to hide such options. Rooms in the class table are coloured by campus, and the .ics calendar names the campus too.",
    addDropTitle: "Add-drop week",
    addDrop: [
      "Edusoft only shows lecturers in the add-drop week. Don't start over: press Import .json with your saved file (or just reopen the page, it saves itself), then paste the table from Edusoft again.",
      "Existing classes get their lecturers, sizes and seats updated and keep your choices. Classes that have become full are unchecked.",
      "To change a few courses: press Keep these classes on the chosen timetable, then check other groups of the courses you want to change.",
    ],
    faqTitle: "FAQ",
    faq: [
      {
        title: "Pasting says the columns don't line up?",
        body: "A cell is usually missing or extra at the start or end of the selection. Select again from the course code to the dates. Your text stays in the field so you can retry.",
      },
      {
        title: "Why is a class missing?",
        body: "EX groups and classes without a day or period can't be placed on a timetable, so they are skipped; the count is shown when you paste.",
      },
      {
        title: "Two classes at the same time in one timetable?",
        body: "IUHaha also compares the dates column: classes in different halves of the semester don't clash.",
      },
      {
        title: "The share link doesn't update?",
        body: "When the list is too long to fit in a link, use Save .json and send the file.",
      },
    ],
    periodsTitle: "Period times",
    periodsNote:
      "Periods last 50 minutes with breaks after periods 3, 6 and 9. Evening periods (13 and later) follow the same pattern.",
    period: "Period",
    time: "Time",
    back: "Back to the planner",
  },
};

const DocsIndex: NextPage = () => {
  const { lang } = useI18n();
  const c = CONTENT[lang];

  return (
    <>
      <Head>
        <title>{`${c.title} | IUHaha`}</title>
        <meta name="description" content={c.intro} />
        <meta property="og:title" content={`${c.title} | IUHaha`} />
        <meta property="og:url" content={CanonicalURL + "/docs"} />
        <meta property="og:description" content={c.intro} />
        <meta property="og:type" content="website" />
      </Head>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,44rem)_minmax(16rem,22rem)] lg:justify-between">
        <article className="min-w-0">
          <h1 className="font-cond text-4xl font-bold text-enamel">
            {c.title}
          </h1>
          <p className="mt-3 max-w-[65ch] text-[1.05rem] leading-relaxed text-ink-soft">
            {c.intro}
          </p>

          <h2 className="mt-10 font-cond text-xl font-bold uppercase tracking-label text-ink">
            {c.stepsTitle}
          </h2>
          <ol className="mt-3 border-t border-enamel">
            {c.steps.map((step, index) => (
              <li
                key={step.title}
                className="grid grid-cols-[3rem_1fr] border-b border-hairline py-4"
              >
                <span className="tabular font-cond text-3xl font-bold leading-none text-enamel">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1 max-w-[65ch] leading-relaxed text-ink-soft">
                    {step.body}
                  </p>
                  {step.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={step.image.src}
                      alt={step.image.alt}
                      width={1255}
                      height={602}
                      loading="lazy"
                      className="mt-3 h-auto w-full border border-hairline"
                    />
                  )}
                </div>
              </li>
            ))}
          </ol>

          <h2 className="mt-10 font-cond text-xl font-bold uppercase tracking-label text-ink">
            {c.roomsTitle}
          </h2>
          <ul className="mt-3 border-t border-hairline-strong">
            {c.places.map((place) => (
              <li
                key={place.campus}
                className="grid gap-x-4 gap-y-1 border-b border-hairline py-4 sm:grid-cols-[10rem_1fr]"
              >
                <p className="tabular flex flex-wrap content-start gap-1 font-cond text-sm">
                  {place.rooms.map((room) => (
                    <span
                      key={room}
                      className={`px-1 font-semibold ${
                        CAMPUS_CLASS[place.campus]
                      }`}
                    >
                      {room}
                    </span>
                  ))}
                </p>
                <div className="sm:col-start-2 sm:row-start-1">
                  <h3 className="font-semibold text-ink">{place.name}</h3>
                  <p className="mt-1 max-w-[65ch] leading-relaxed text-ink-soft">
                    {place.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 max-w-[65ch] leading-relaxed text-ink-soft">
            {c.roomsNote}
          </p>

          <h2 className="mt-10 font-cond text-xl font-bold uppercase tracking-label text-ink">
            {c.addDropTitle}
          </h2>
          <div className="mt-3 space-y-3">
            {c.addDrop.map((paragraph) => (
              <p
                key={paragraph}
                className="max-w-[65ch] leading-relaxed text-ink-soft"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <h2 className="mt-10 font-cond text-xl font-bold uppercase tracking-label text-ink">
            {c.faqTitle}
          </h2>
          <dl className="mt-3 border-t border-hairline-strong">
            {c.faq.map((item) => (
              <div key={item.title} className="border-b border-hairline py-4">
                <dt className="font-semibold text-ink">{item.title}</dt>
                <dd className="mt-1 max-w-[65ch] leading-relaxed text-ink-soft">
                  {item.body}
                </dd>
              </div>
            ))}
          </dl>

          <Link href="/">
            <a className="mt-8 inline-block bg-enamel px-5 py-2.5 text-sm font-semibold text-white hover:bg-enamel-deep">
              {c.back}
            </a>
          </Link>
        </article>

        <aside className="self-start bg-enamel p-4 text-white lg:sticky lg:top-[72px]">
          <h2 className="font-cond text-xl font-bold">{c.periodsTitle}</h2>
          <table className="tabular mt-3 w-full border-t border-enamel-line font-cond">
            <thead>
              <tr className="text-left text-xs uppercase tracking-board text-signal">
                <th className="py-1.5">{c.period}</th>
                <th className="py-1.5">{c.time}</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 16 }, (_, index) => index + 1).map(
                (period) => (
                  <tr
                    key={period}
                    className={`border-t border-enamel-line ${
                      period > 12 ? "text-enamel-muted" : ""
                    }`}
                  >
                    <td className="py-1 font-semibold">{period}</td>
                    <td className="py-1">
                      {formatMinutes(getPeriodStart(period))} –{" "}
                      {formatMinutes(getPeriodsEnd(period, 1))}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
          <p className="mt-3 text-xs leading-relaxed text-enamel-frost">
            {c.periodsNote}
          </p>
        </aside>
      </div>
    </>
  );
};

export default DocsIndex;
