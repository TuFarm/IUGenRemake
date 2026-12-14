import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/barlow-semi-condensed/500.css";
import "@fontsource/barlow-semi-condensed/600.css";
import "@fontsource/barlow-semi-condensed/700.css";
import "../styles/globals.css";
import type { AppProps } from "next/app";
import Layout from "../components/layout";
import { PlannerProvider } from "../components/planner/PlannerProvider";
import { I18nProvider } from "../lib/i18n";

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <I18nProvider>
      <PlannerProvider>
        <Layout>
          <Component {...pageProps} />
        </Layout>
      </PlannerProvider>
    </I18nProvider>
  );
}

export default MyApp;
