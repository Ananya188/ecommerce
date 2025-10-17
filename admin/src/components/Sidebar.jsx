import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { 
  Menu, X, ChevronLeft, ChevronRight, LayoutDashboard, Settings, 
  ListPlus, MenuSquare, ScanFace, MarsStrokeIcon, ShipIcon, Newspaper, 
  HeartPlus, HelpCircle, ListOrdered, ChevronDown 
} from "lucide-react";
import { motion } from "framer-motion";

const Sidebar = ({ userRole }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState(null);

  const adminName = "Mark R.";

  const menus = [
    { name: "Dashboard", icon: MenuSquare, to: "/" },
    {
      name: "Products",
      icon: ListOrdered,
      subMenu: [
        { name: "Add Items", to: "/products/add" },
        { name: "List Items", to: "/products/list" },
      ],
    },
    { name: "Orders", icon: LayoutDashboard, to: "/orders" },
    { name: "Customer", icon: ScanFace, to: "/customer" },
    { name: "Inventory", icon: MarsStrokeIcon, to: "/inventory" },
    { name: "Shipping", icon: ShipIcon, to: "/shipping" },
    { name: "Marketing & Promotions", icon: Newspaper, to: "/marketing" },
    { name: "Review", icon: HeartPlus, to: "/review" },
    // SuperAdmin-only menu
    {
      name: "Users",
      icon: ListOrdered,
      role: "superadmin",
      subMenu: [
        { name: "Create Admin", to: "/users/create-admin" },
        { name: "Manage Admins", to: "/users/manage-admins" },
      ],
    },
  ];

  const sidebarWidth = isCollapsed ? "w-20" : "w-64";
  const mobileTranslate = isMobileOpen ? "translate-x-0" : "-translate-x-full";

  return (
    <>
      {/* Mobile Toggle */}
      <div className="lg:hidden fixed top-0 left-0 z-50 flex items-center bg-gray-900 text-white w-full p-3 shadow-md">
        <button onClick={() => setIsMobileOpen(!isMobileOpen)} className="text-2xl">
          {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
        <h1 className="ml-3 text-lg font-semibold">Admin Panel</h1>
      </div>

      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <motion.div
        className={` ${sidebarWidth} fixed lg:static z-40 bg-white text-gray-800 p-4 pt-16 lg:pt-4 flex flex-col justify-between shadow-xl transition-all duration-300 ease-in-out lg:${sidebarWidth} ${mobileTranslate} lg:translate-x-0`}
      >
        {/* Collapse Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:block absolute -right-3 top-6 p-1 rounded-full bg-gray-900 text-white shadow-md z-50"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        {/* Logo / Admin Initial */}
        <div className={`flex items-center gap-2 mb-4 ${isCollapsed ? 'justify-center' : 'justify-start'}`}>
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
            {adminName.charAt(0)}
          </div>
          {!isCollapsed && (
            <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="text-xl font-bold text-gray-900 hidden lg:block">
              Dashboard
            </motion.h1>
          )}
        </div>

        {/* Navigation */}
        <div className="flex-1 space-y-2">
          {menus.map((menu, i) => {
            if (menu.role && menu.role !== userRole) return null;

            const hasSubmenu = menu.subMenu && menu.subMenu.length > 0;

            return (
              <div key={i}>
                {hasSubmenu ? (
                  // Menu with submenu
                  <div
                    className={`flex items-center justify-between p-3 rounded-lg transition-colors duration-200 cursor-pointer ${
                      isCollapsed ? "justify-center" : "justify-between"
                    }`}
                    onClick={() => setOpenSubmenu(openSubmenu === i ? null : i)}
                  >
                    <div className="flex items-center gap-4">
                      <menu.icon className="w-5 h-5 min-w-[1.25rem] text-gray-600" />
                      {!isCollapsed && <span className="text-sm text-gray-700">{menu.name}</span>}
                    </div>
                    {!isCollapsed && (
                      <ChevronDown
                        className={`w-4 h-4 text-gray-500 transform transition-transform duration-200 ${
                          openSubmenu === i ? "rotate-180" : ""
                        }`}
                      />
                    )}
                  </div>
                ) : (
                  // Normal menu
                  <NavLink
                    to={menu.to}
                    onClick={() => setIsMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-4 p-3 rounded-lg transition-colors duration-200 ${
                        isActive
                          ? "bg-gray-100 text-indigo-600 font-semibold shadow-sm"
                          : "text-gray-600 hover:bg-gray-50 hover:text-indigo-600"
                      } ${isCollapsed ? "justify-center" : "justify-start"}`
                    }
                  >
                    <menu.icon className="w-5 h-5 min-w-[1.25rem]" />
                    {!isCollapsed && <span className="text-sm">{menu.name}</span>}
                  </NavLink>
                )}

                {/* Submenu */}
                {hasSubmenu && openSubmenu === i && !isCollapsed && (
                  <div className="pl-8 flex flex-col space-y-1 mt-1">
                    {menu.subMenu.map((sub, j) => (
                      <NavLink
                        key={j}
                        to={sub.to}
                        onClick={() => setIsMobileOpen(false)}
                        className={({ isActive }) =>
                          `p-2 rounded-lg text-sm transition-colors duration-200 ${
                            isActive
                              ? "bg-gray-100 text-indigo-600 font-semibold shadow-sm"
                              : "text-gray-500 hover:bg-gray-50 hover:text-indigo-600"
                          }`
                        }
                      >
                        {sub.name}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </motion.div>
    </>
  );
};

export default Sidebar;
