"use client";
import React, { useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSidebar } from "../context/SidebarContext";
import {
  BoxCubeIcon,
  CalenderIcon,
  GridIcon,
  HorizontaLDots,
  PageIcon,
  PieChartIcon,
  PlugInIcon,
  TableIcon,
  UserCircleIcon,
} from "../icons/index";
import {
  CheckLineIcon,
  FunnelIcon,
  MessageCircleIcon,
  TrophyIcon,
} from "lucide-react";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path: string;
};

const TreeIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    className="w-5 h-5"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M10 3H14V7H10V3Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M4 17H8V21H4V17Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M16 17H20V21H16V17Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M12 7V11"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M6 17V15C6 13.8954 6.89543 13 8 13H16C17.1046 13 18 13.8954 18 15V17"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const navItems: NavItem[] = [
  { icon: <GridIcon />, name: "Centro de Comando", path: "/" },
  { icon: <CalenderIcon />, name: "Eventos e Mobilização", path: "/calendar" },
  { icon: <UserCircleIcon />, name: "Gestão de Usuários", path: "/profile" },
  {
    icon: <TreeIcon />,
    name: "Estrutura Hierárquica (Árvore)",
    path: "/form-elements",
  },
  {
    icon: <TableIcon />,
    name: `Apoiadores\u00A0\u00A0Cadastros`,
    path: "/basic-tables",
  },
  { icon: <MessageCircleIcon />, name: "Mensagens", path: "/messages" },
  { icon: <PageIcon />, name: "Configurações e Relatórios", path: "/blank" },
  { icon: <FunnelIcon />, name: " Funil de Conversão", path: "/conversion-funnel" },
  { icon: <TrophyIcon />, name: "Ranking", path: "/ranking" },
  { icon: <CheckLineIcon />, name: "Check-in", path: "/check-in" },
  {
    icon: <TreeIcon />,
    name: "Painel de Hierarquia (Árvore)",
    path: "/tree",
  },
];

const othersItems: NavItem[] = [
  { icon: <PieChartIcon />, name: "Inteligência Territorial", path: "/line-chart" },
  { icon: <BoxCubeIcon />, name: "Operação da Campanha", path: "/alerts" },
  { icon: <PlugInIcon />, name: "Acesso e Autenticação", path: "/signin" },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const pathname = usePathname();

  const isActive = useCallback((path: string) => path === pathname, [pathname]);

  const renderMenuItems = (items: NavItem[]) => (
    <ul className="flex flex-col gap-4">
      {items.map((nav) => (
        <li key={nav.name}>
          <Link
            href={nav.path}
            className={`menu-item group ${
              isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
            } ${
              !isExpanded && !isHovered ? "lg:justify-center" : "lg:justify-start"
            }`}
          >
            <span
              className={`${
                isActive(nav.path)
                  ? "menu-item-icon-active"
                  : "menu-item-icon-inactive"
              }`}
            >
              {nav.icon}
            </span>
            {(isExpanded || isHovered || isMobileOpen) && (
              <span className="menu-item-text">{nav.name}</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 p-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 select-none
        ${
          isExpanded || isMobileOpen
            ? "w-[290px]"
            : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={` flex w-full items-center ${
          !isExpanded && !isHovered ? "lg:justify-center" : "justify-center"
        }`}
      >
        <Link href="/">
          {isExpanded || isHovered || isMobileOpen ? (
            <>
              {/* ✅ SUA LOGO (claro e dark usando o mesmo arquivo .png) */}
              <Image
                className="dark:hidden"
                src="/images/logo/auth-logo.png"
                alt="Voto Certo"
                width={150}
                height={20}
                priority
              />
              <Image
                className="hidden dark:block"
                src="/images/logo/auth-logo.png"
                alt="Voto Certo"
                width={150}
                height={40}
                priority
              />
            </>
          ) : (
            <Image
              src="/images/logo/auth-logo.png"
              alt="Voto Certo"
              width={32}
              height={32}
              priority
            />
          )}
        </Link>
      </div>

      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                  !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? "Menu" : <HorizontaLDots />}
              </h2>
              {renderMenuItems(navItems)}
            </div>

            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                  !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? "Outros" : <HorizontaLDots />}
              </h2>
              {renderMenuItems(othersItems)}
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;