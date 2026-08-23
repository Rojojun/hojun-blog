import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";

type AppLayoutProps = { children: ReactNode }

const AppLayout = ({ children }: AppLayoutProps) => (
  <>
    <SiteHeader />
    {children}
  </>
)

export default AppLayout
