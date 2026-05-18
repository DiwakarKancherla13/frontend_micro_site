import Sidebar from "./Sidebar";

declare type PageLayoutProps = {
  children: React.ReactNode;
};

const PageLayout: React.FC<PageLayoutProps> = ({ children }) => {
  return (
    <div className="h-[100vh] flex flex-row">
      <div>
        <Sidebar />
      </div>
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {children}
      </div>
    </div>
  );
};

export default PageLayout;
