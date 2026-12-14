import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { WeekDate } from "./schedule";

export type Lang = "vi" | "en";

const vi = {
  "nav.planner": "Xếp lịch",
  "nav.docs": "Hướng dẫn",
  "nav.import": "Nhập .json",
  "nav.save": "Lưu .json",
  "nav.share": "Sao chép link",
  "nav.copied": "Đã sao chép",
  "nav.language": "Ngôn ngữ",
  "nav.more": "Thêm thao tác",

  "paste.label": "Dán bảng môn học từ Edusoft",
  "paste.placeholder":
    "Bôi đen các dòng trong bảng Đăng ký môn học trên Edusoft, Ctrl+C rồi dán vào đây",
  "paste.submit": "Thêm lớp",
  "paste.hint":
    "Dán lại sau này (ví dụ tuần add-drop có giảng viên) sẽ cập nhật lớp cũ mà vẫn giữ lựa chọn của bạn.",
  "paste.added": "Đã thêm {classes} lớp của {courses} môn.",
  "paste.skipped": "Bỏ qua {count} lớp chưa có lịch học (ví dụ nhóm EX).",

  "classes.title": "Lớp đã dán",
  "classes.summary": "{courses} môn · {classes} lớp · {full} lớp hết chỗ",
  "classes.empty":
    "Chưa có lớp nào. Dán bảng từ Edusoft ở trên, hoặc nhập một tệp .json đã lưu.",
  "classes.checkAll": "Chọn mọi lớp còn chỗ",
  "classes.uncheckAll": "Bỏ chọn tất cả",
  "classes.clear": "Xóa hết",
  "classes.deleteCourse": "Xóa môn {course}",
  "classes.deleteClass": "Xóa lớp {group}",
  "classes.toggleCourse": "Chọn các lớp của {course}",
  "classes.toggleClass": "Chọn lớp {group}",
  "classes.full": "Hết",
  "classes.fullHint":
    "Lớp đã hết chỗ, không được xếp vào TKB trừ khi bạn chọn lại.",
  "classes.credits": "{credits} tín chỉ",

  "col.classCode": "Mã lớp",
  "col.capacity": "Sĩ số",
  "col.remaining": "CL",
  "col.day": "Thứ",
  "col.start": "Tiết bắt đầu",
  "col.room": "Phòng",
  "col.lecturer": "Giảng viên",

  "options.title": "Phương án",
  "options.count": "{count} phương án",
  "options.countTruncated":
    "{count}+ phương án (dừng ở {count} để không treo trình duyệt)",
  "options.none":
    "Không có phương án nào thỏa điều kiện. Thử bỏ bớt điều kiện hoặc chọn thêm lớp.",
  "options.noneActive": "Chọn ít nhất một lớp để tạo thời khóa biểu.",
  "options.overCredits":
    "Các môn đang chọn có ít nhất {credits} tín chỉ, vượt giới hạn {max} tín chỉ một học kỳ của trường. Bỏ chọn bớt môn (ít nhất {over} tín chỉ) để xem các phương án.",
  "options.noAdjacent": "Không học liền 2 môn",
  "options.minFreeDays": "Ngày trống tối thiểu",
  "options.avoidCampusMove": "Tránh chạy cơ sở",
  "options.page": "Trang {page} / {pages}",
  "options.prev": "Trang trước",
  "options.next": "Trang sau",
  "options.pick": "Chọn phương án #{number}",

  "board.title": "Thời khóa biểu đã chọn",
  "board.preview": "Phương án #{number}",
  "board.chosen": "Đã chọn",
  "board.notInOptions": "Không còn trong các phương án hiện tại",
  "board.credits": "{credits} tín chỉ",
  "board.overCredits": "{credits} tín chỉ, vượt giới hạn {max}",
  "board.empty": "Chọn một phương án để xem thời khóa biểu ở đây.",
  "board.png": "Ảnh PNG",
  "board.ics": "Lịch .ics",
  "board.print": "In / PDF",
  "board.keep": "Giữ các lớp này",
  "board.keepHint": "Bỏ chọn mọi lớp khác để tinh chỉnh từ thời khóa biểu này",
  "board.choose": "Chọn TKB này",
  "board.release": "Bỏ chọn",
  "board.icsDone": "Đã xuất {events} buổi học.",
  "board.icsSkipped": "{count} buổi không có TG học nên không có trong lịch.",
  "board.icsNone":
    "Không có buổi nào có TG học để xuất lịch. Hãy dán lại bảng từ Edusoft.",
  "board.period": "Tiết",
  "board.periodRange": "tiết {start}–{end}",
  "board.onlyDates": "chỉ {dates}",

  "campus.main": "Cơ sở chính",
  "campus.library": "Thư viện Trung tâm",
  "campus.environment": "Viện Môi trường và Tài nguyên",
  "campus.weekday": "Thứ {day}",
  "campus.title": "Phải chạy cơ sở {count} lần mỗi tuần",
  "campus.move":
    "{day}: hết tiết {end} ở {fromRoom} ({fromCampus}), tiết {start} đã ở {toRoom} ({toCampus}), chỉ nghỉ {minutes} phút.",
  "campus.hint":
    "Thư viện Trung tâm (phòng L.xxx) và Viện Môi trường và Tài nguyên (phòng C.xxx) cách trường khoảng 2 km, rất dễ trễ học. Thử chọn phương án khác hoặc bật “Tránh chạy cơ sở”.",
  "campus.badge": "Phải đi từ {room} ({campus}) sang, chỉ nghỉ {minutes} phút",
  "campus.optionBadge": "Phương án này phải chạy cơ sở",

  "import.title": "Nhập {file}",
  "import.body":
    "Tệp có {courses} môn, {classes} lớp. Thay thế dữ liệu hiện tại hay gộp vào?",
  "import.replace": "Thay thế",
  "import.merge": "Gộp vào",
  "import.cancel": "Hủy",
  "import.done": "Đã nhập {courses} môn.",

  "error.columns":
    "Không đọc được bảng: số cột không khớp. Hãy bôi đen từ ô Mã MH của dòng đầu tới ô TG học của dòng cuối rồi dán lại.",
  "error.format": "Không đọc được bảng: có dòng sai định dạng ({detail}).",
  "error.noTimetable": "Các lớp vừa dán đều chưa có lịch học (ví dụ nhóm EX).",
  "error.shareLink": "Link chia sẻ bị hỏng hoặc không đầy đủ.",
  "error.file": "Không nhập được tệp: {detail}.",
  "error.fileNotJson": "Không nhập được tệp: đây không phải tệp JSON.",
  "error.fileNotWorkspace":
    "Không nhập được tệp: đây không phải tệp đã lưu từ IUHaha.",
  "error.fileInvalid": "Không nhập được tệp: tệp bị hỏng hoặc đã bị sửa.",
  "error.png": "Không tạo được ảnh. Thử lại, hoặc dùng In / PDF.",
  "error.dismiss": "Đóng thông báo",
  "error.shareTooLong":
    "Danh sách quá dài để đưa vào link. Hãy dùng Lưu .json để chia sẻ.",

  "footer.credit":
    "Dựa trên IUGen 2 của Nguyễn Anh Khoa, cùng Hồ Nguyễn Phương Anh.",
  "footer.remake": "Bản làm lại IUHaha: Phạm Hoàng Tuấn Tú.",
  "footer.disclaimer":
    "Không phải công cụ chính thức của Trường Đại học Quốc tế.",
  "footer.original": "IUGen 2 gốc",
  "footer.source": "Mã nguồn IUHaha",
  "footer.conduct": "Quy tắc ứng xử",
  "footer.license": "Giấy phép MIT",

  "tip.import": "Mở tệp .json đã lưu trước đó để làm tiếp.",
  "tip.save": "Tải mọi lớp, lựa chọn và bộ lọc về máy thành tệp .json.",
  "tip.share": "Sao chép link chứa danh sách lớp để gửi cho bạn bè.",
  "tip.language": "Đổi ngôn ngữ giao diện",
  "tip.pasteSubmit":
    "Thêm các lớp trong ô dán (phím tắt Ctrl+Enter). Dán vào ô trống thì lớp được thêm ngay.",
  "tip.checkAll": "Chọn lại mọi lớp, trừ lớp đã hết chỗ.",
  "tip.uncheckAll": "Bỏ chọn mọi lớp để tự chọn lại từ đầu.",
  "tip.clear": "Xóa toàn bộ lớp đã dán. Bấm thêm lần nữa để xác nhận.",
  "tip.toggleCourse":
    "Chọn hoặc bỏ chọn mọi lớp của môn này. Chỉ lớp được chọn mới được xếp vào thời khóa biểu.",
  "tip.col.classCode": "Mã lớp trên Edusoft.",
  "tip.col.capacity": "Số sinh viên tối đa của lớp.",
  "tip.col.remaining": "Số chỗ còn lại. Hết nghĩa là lớp đã đầy.",
  "tip.col.day": "Thứ trong tuần của từng buổi học.",
  "tip.col.start":
    "Tiết bắt đầu của từng buổi. Giờ của các tiết có ở trang Hướng dẫn.",
  "tip.col.lecturer": "Giảng viên thường chỉ hiện vào tuần add-drop.",
  "tip.col.room":
    "Phòng học của từng buổi, tô màu theo cơ sở: xanh là cơ sở chính, cam là Thư viện Trung tâm (L.xxx), lục là Viện Môi trường và Tài nguyên (C.xxx).",
  "tip.noAdjacent":
    "Bỏ các phương án có hai lớp học nối tiếp nhau không nghỉ trong cùng một ngày.",
  "tip.minFreeDays":
    "Số ngày từ Thứ Hai tới Thứ Bảy tối thiểu không có buổi học nào.",
  "tip.avoidCampusMove":
    "Bỏ các phương án phải đổi cơ sở giữa 2 tiết liền nhau. Phòng A, QTA, LA ở cơ sở chính; phòng L.xxx ở Thư viện Trung tâm và phòng C.xxx ở Viện Môi trường, cách trường khoảng 2 km.",
  "tip.choose":
    "Chốt phương án này. Khi bạn đổi lớp hay bộ lọc, nó vẫn được giữ trên bảng.",
  "tip.release": "Bấm để bỏ chốt phương án này.",
  "tip.png": "Tải ảnh thời khóa biểu để lưu hoặc gửi bạn bè.",
  "tip.ics":
    "Tải tệp lịch để nhập vào Google Calendar, Outlook hay lịch điện thoại.",
  "tip.print": "In thời khóa biểu, hoặc chọn Lưu thành PDF trong hộp thoại in.",

  "meta.description":
    "Dán bảng môn học từ Edusoft, xem mọi thời khóa biểu không trùng giờ và xuất ra ảnh, lịch hoặc tệp.",

  "day.Mon": "Hai",
  "day.Tue": "Ba",
  "day.Wed": "Tư",
  "day.Thu": "Năm",
  "day.Fri": "Sáu",
  "day.Sat": "Bảy",
  "day.Sun": "CN",
  "dayShort.Mon": "T2",
  "dayShort.Tue": "T3",
  "dayShort.Wed": "T4",
  "dayShort.Thu": "T5",
  "dayShort.Fri": "T6",
  "dayShort.Sat": "T7",
  "dayShort.Sun": "CN",
};

export type MessageKey = keyof typeof vi;

const en: Record<MessageKey, string> = {
  "nav.planner": "Planner",
  "nav.docs": "Docs",
  "nav.import": "Import .json",
  "nav.save": "Save .json",
  "nav.share": "Copy link",
  "nav.copied": "Copied",
  "nav.language": "Language",
  "nav.more": "More actions",

  "paste.label": "Paste the course table from Edusoft",
  "paste.placeholder":
    "Select the rows of Edusoft's course registration table, press Ctrl+C and paste here",
  "paste.submit": "Add classes",
  "paste.hint":
    "Pasting again later (e.g. in add-drop week, with lecturers) updates your classes and keeps your choices.",
  "paste.added": "Added {classes} classes from {courses} courses.",
  "paste.skipped":
    "Skipped {count} classes without a timetable (e.g. EX groups).",

  "classes.title": "Pasted classes",
  "classes.summary": "{courses} courses · {classes} classes · {full} full",
  "classes.empty":
    "No classes yet. Paste the table from Edusoft above, or import a saved .json file.",
  "classes.checkAll": "Check every open class",
  "classes.uncheckAll": "Uncheck all",
  "classes.clear": "Clear all",
  "classes.deleteCourse": "Delete course {course}",
  "classes.deleteClass": "Delete class {group}",
  "classes.toggleCourse": "Check the classes of {course}",
  "classes.toggleClass": "Check class {group}",
  "classes.full": "Full",
  "classes.fullHint":
    "This class is full and is left out of timetables unless you check it.",
  "classes.credits": "{credits} credits",

  "col.classCode": "Class",
  "col.capacity": "Size",
  "col.remaining": "Left",
  "col.day": "Date",
  "col.start": "Start Period",
  "col.room": "Location",
  "col.lecturer": "Lecturer",

  "options.title": "Options",
  "options.count": "{count} timetables",
  "options.countTruncated":
    "{count}+ timetables (stopped at {count} to keep the page fast)",
  "options.none":
    "No timetable fits these rules. Relax a rule or check more classes.",
  "options.noneActive": "Check at least one class to generate timetables.",
  "options.overCredits":
    "The checked courses add up to at least {credits} credits, over IU's limit of {max} credits a semester. Uncheck some courses (at least {over} credits) to see timetables.",
  "options.noAdjacent": "No back-to-back classes",
  "options.minFreeDays": "Minimum free days",
  "options.avoidCampusMove": "Avoid campus moves",
  "options.page": "Page {page} of {pages}",
  "options.prev": "Previous page",
  "options.next": "Next page",
  "options.pick": "Choose option #{number}",

  "board.title": "Chosen timetable",
  "board.preview": "Option #{number}",
  "board.chosen": "Chosen",
  "board.notInOptions": "No longer among the current options",
  "board.credits": "{credits} credits",
  "board.overCredits": "{credits} credits, over the {max} limit",
  "board.empty": "Choose an option to see its timetable here.",
  "board.png": "PNG image",
  "board.ics": "Calendar .ics",
  "board.print": "Print / PDF",
  "board.keep": "Keep these classes",
  "board.keepHint":
    "Uncheck every other class to fine-tune from this timetable",
  "board.choose": "Choose this",
  "board.release": "Unchoose",
  "board.icsDone": "Exported {events} weekly sessions.",
  "board.icsSkipped":
    "{count} sessions have no dates, so they are not in the calendar.",
  "board.icsNone":
    "No session has dates to export. Paste the table from Edusoft again.",
  "board.period": "Period",
  "board.periodRange": "periods {start}–{end}",
  "board.onlyDates": "only {dates}",

  "campus.main": "Main campus",
  "campus.library": "Central Library",
  "campus.environment": "Institute for Environment and Resources",
  "campus.weekday": "{day}",
  "campus.title": "{count} campus moves a week",
  "campus.move":
    "{day}: period {end} ends in {fromRoom} ({fromCampus}), period {start} starts in {toRoom} ({toCampus}), only {minutes} minutes apart.",
  "campus.hint":
    "The Central Library (L.xxx rooms) and the Institute for Environment and Resources (C.xxx rooms) are about 2 km from campus, so you'll likely be late. Try another option or turn on “Avoid campus moves”.",
  "campus.badge": "Coming from {room} ({campus}) with only {minutes} minutes",
  "campus.optionBadge": "This option has campus moves",

  "import.title": "Import {file}",
  "import.body":
    "The file has {courses} courses, {classes} classes. Replace your current data or merge it in?",
  "import.replace": "Replace",
  "import.merge": "Merge",
  "import.cancel": "Cancel",
  "import.done": "Imported {courses} courses.",

  "error.columns":
    "Couldn't read the table: the columns don't line up. Select from the course code of the first row to the dates of the last row and paste again.",
  "error.format":
    "Couldn't read the table: a row has an unexpected format ({detail}).",
  "error.noTimetable":
    "None of the pasted classes has a timetable yet (e.g. EX groups).",
  "error.shareLink": "The share link is broken or incomplete.",
  "error.file": "Couldn't import the file: {detail}.",
  "error.fileNotJson": "Couldn't import the file: it is not a JSON file.",
  "error.fileNotWorkspace":
    "Couldn't import the file: it was not saved from IUHaha.",
  "error.fileInvalid": "Couldn't import the file: it is damaged or was edited.",
  "error.png": "Couldn't create the image. Try again, or use Print / PDF.",
  "error.dismiss": "Dismiss message",
  "error.shareTooLong":
    "Too many classes to fit in a link. Use Save .json to share instead.",

  "footer.credit":
    "Built on IUGen 2 by Nguyễn Anh Khoa, with Hồ Nguyễn Phương Anh.",
  "footer.remake": "IUHaha remake by Phạm Hoàng Tuấn Tú.",
  "footer.disclaimer": "Not an official tool of International University.",
  "footer.original": "Original IUGen 2",
  "footer.source": "IUHaha source",
  "footer.conduct": "Code of conduct",
  "footer.license": "MIT License",

  "tip.import": "Open a .json file you saved earlier to carry on.",
  "tip.save": "Download all classes, choices and filters as a .json file.",
  "tip.share": "Copy a link with your class list to send to friends.",
  "tip.language": "Change the interface language",
  "tip.pasteSubmit":
    "Add the classes in the paste field (shortcut Ctrl+Enter). Pasting into an empty field adds them at once.",
  "tip.checkAll": "Check every class again, except full ones.",
  "tip.uncheckAll": "Uncheck every class to pick again from scratch.",
  "tip.clear": "Remove every pasted class. Click again to confirm.",
  "tip.toggleCourse":
    "Check or uncheck every class of this course. Only checked classes go into timetables.",
  "tip.col.classCode": "The class code on Edusoft.",
  "tip.col.capacity": "The maximum number of students.",
  "tip.col.remaining": "Seats left. Full means the class has no seats.",
  "tip.col.day": "The weekday of each session.",
  "tip.col.start":
    "The first period of each session. Period times are on the Docs page.",
  "tip.col.lecturer": "Lecturers usually appear only in add-drop week.",
  "tip.col.room":
    "The room of each session, coloured by campus: blue for the main campus, orange for the Central Library (L.xxx), green for the Institute for Environment and Resources (C.xxx).",
  "tip.noAdjacent":
    "Leave out timetables where two classes run back to back on the same day.",
  "tip.minFreeDays":
    "The minimum number of days from Monday to Saturday with no classes.",
  "tip.avoidCampusMove":
    "Hide options that switch campus between back-to-back periods. A, QTA and LA rooms are on the main campus; L.xxx rooms are in the Central Library and C.xxx rooms in the Institute for Environment and Resources, about 2 km away.",
  "tip.choose":
    "Pin this option. It stays on the board when you change classes or filters.",
  "tip.release": "Click to unpin this option.",
  "tip.png": "Download the timetable as an image to keep or share.",
  "tip.ics":
    "Download a calendar file for Google Calendar, Outlook or your phone.",
  "tip.print":
    "Print the timetable, or choose Save as PDF in the print dialog.",

  "meta.description":
    "Paste the course table from Edusoft, see every clash-free timetable and export it as an image, calendar or file.",

  "day.Mon": "Mon",
  "day.Tue": "Tue",
  "day.Wed": "Wed",
  "day.Thu": "Thu",
  "day.Fri": "Fri",
  "day.Sat": "Sat",
  "day.Sun": "Sun",
  "dayShort.Mon": "MON",
  "dayShort.Tue": "TUE",
  "dayShort.Wed": "WED",
  "dayShort.Thu": "THU",
  "dayShort.Fri": "FRI",
  "dayShort.Sat": "SAT",
  "dayShort.Sun": "SUN",
};

const MESSAGES: Record<Lang, Record<MessageKey, string>> = { vi, en };
const STORAGE_KEY = "iuhaha:lang";

export type Translate = (
  key: MessageKey,
  vars?: Record<string, string | number>
) => string;

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Translate;
  dayName: (weekDate: WeekDate, short?: boolean) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("vi");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored == "vi" || stored == "en") setLangState(stored);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {}
  }, []);

  const value = useMemo<I18nValue>(() => {
    const t: Translate = (key, vars) =>
      MESSAGES[lang][key].replace(/\{(\w+)\}/g, (match, name) =>
        vars && name in vars ? String(vars[name]) : match
      );
    return {
      lang,
      setLang,
      t,
      dayName: (weekDate, short = false) =>
        t(`${short ? "dayShort" : "day"}.${weekDate}` as MessageKey),
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw Error("useI18n() must be used inside <I18nProvider>");
  return value;
}

// A message kept untranslated, so it follows later language switches.
export type Message =
  | { key: MessageKey; vars?: Record<string, string | number> }
  | { raw: string };

export const translateMessage = (t: Translate, message: Message) =>
  "raw" in message ? message.raw : t(message.key, message.vars);

// Parser errors are thrown in English; map them to UI messages.
export function errorMessage(message: string): Message {
  if (message.startsWith("Failed to match")) return { key: "error.columns" };
  if (message.startsWith("No class with a timetable"))
    return { key: "error.noTimetable" };
  if (message.startsWith("Failed to parse")) return { key: "error.shareLink" };
  if (
    message.startsWith("Missing date") ||
    message.startsWith("Invalid week date")
  )
    return { key: "error.format", vars: { detail: message.split(":")[0] } };
  return { raw: message };
}
