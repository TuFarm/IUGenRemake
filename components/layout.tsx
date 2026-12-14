import { ReactElement } from "react";
import Footer from "./shell/Footer";
import Header from "./shell/Header";

interface LayoutProps {
  children: ReactElement;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="grid min-h-screen grid-rows-[auto_1fr_auto] bg-paper font-sans text-ink">
      <Header />
      <main className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-7">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
