import { Campus, getCampus } from "lib/campus";
import { useI18n } from "lib/i18n";

// Off-campus rooms stand out, so a 2 km ride shows before a class is picked.
export const CAMPUS_CLASS: Record<Campus, string> = {
  main: "text-enamel",
  library: "bg-library-wash text-library",
  environment: "bg-institute-wash text-institute",
};

const RoomTag = ({ room }: { room: string }) => {
  const { t } = useI18n();
  const campus = getCampus(room);
  if (!room || room == "-") return <>—</>;
  if (!campus) return <>{room}</>;
  return (
    <span
      title={t(`campus.${campus}`)}
      className={`px-1 font-semibold ${CAMPUS_CLASS[campus]}`}
    >
      {room}
    </span>
  );
};

export default RoomTag;
