import {
  SidebarLinks,
  SidebarLogoHeader,
} from "@/apps/Renuity/lyfe-shared/SidebarComponents";
import { Button } from "@/apps/Renuity/shadcn/components/ui/button";
import {
  Sidebar as SB,
  SidebarProvider,
} from "@/apps/Renuity/shadcn/components/ui/sidebar";
import { History, LayoutDashboard, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import React from "react";

const Sidebar: React.FC = () => {
  return (
    <SidebarProvider>
      <SB>
        <SidebarLogoHeader
          classname="px-4 py-3"
          logo={
            <div
              className="relative w-full"
              style={{ aspectRatio: "6.5 / 1" }}
            >
              <img
                src="/renuity-assets/reunit-logo.png"
                alt="Reunit Logo"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                }}
              />
            </div>
          }
        />
        <div className="px-2 py-3">
          <Link to="/Renuity/new-session" className="w-full">
            <Button className="w-full bg-navy hover:bg-navy hover:opacity-55 cursor-pointer">
              <Plus /> New Session
            </Button>
          </Link>
        </div>
        <SidebarLinks
          links={[
            { name: "Dashboard", path: "/Renuity", icon: LayoutDashboard },
            { name: "History", path: "/Renuity/history", icon: History },
          ]}
        />
      </SB>
    </SidebarProvider>
  );
};

export default Sidebar;
