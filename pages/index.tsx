import Head from "next/head";
import ChosenBoard from "../components/planner/ChosenBoard";
import ClassesTable from "../components/planner/ClassesTable";
import ImportPrompt from "../components/planner/ImportPrompt";
import NoticeBar from "../components/planner/NoticeBar";
import OptionsPanel from "../components/planner/OptionsPanel";
import PasteForm from "../components/planner/PasteForm";
import { useI18n } from "../lib/i18n";
import { CanonicalURL } from "../lib/utils";

const Planner = () => {
  const { t } = useI18n();
  const description = t("meta.description");

  return (
    <>
      <Head>
        <title>IUHaha</title>
        <meta name="description" content={description} />
        <meta property="og:title" content="IUHaha" />
        <meta property="og:url" content={CanonicalURL} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
      </Head>
      {/* From 1280px the classes table keeps its full width and the board takes the rest. */}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(50rem,1fr)_minmax(24rem,38rem)] xl:gap-5">
        <div className="flex min-w-0 flex-col gap-5">
          <PasteForm />
          <NoticeBar />
          <ImportPrompt />
          <ClassesTable />
          <OptionsPanel />
        </div>
        <aside className="order-first xl:sticky xl:top-[72px] xl:order-none">
          <ChosenBoard />
        </aside>
      </div>
    </>
  );
};

export default Planner;
