"use client";
import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Menu, X, Calendar, Search, LayoutDashboard, Shield, User, LogOut, Heart, Globe, Check, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth-context";
import { useLang, type Lang } from "@/lib/lang-context";
import Logo from "@/components/logo";

const LANGS: { code: Lang; label: string; abbr: string }[] = [
  { code: "en", label: "English", abbr: "EN" },
  { code: "fr", label: "Français", abbr: "FR" },
  { code: "ar", label: "العربية", abbr: "DZ" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t, lang, setLang } = useLang();
  const router = useRouter();
  const navigate = router.push;
  const location = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const arClass = lang === "ar" ? "font-arabic" : "";

  function handleLogout() {
    logout();
    navigate("/");
  }

  const navLinks = [
    { label: t("findDoctors"), href: "/doctors", icon: Search },
    ...(user?.role === "patient" ? [{ label: t("appointments"), href: "/appointments", icon: Calendar }] : []),
    ...(user?.role === "doctor" ? [{ label: t("dashboard"), href: "/dashboard/doctor", icon: LayoutDashboard }] : []),
    ...(user?.role === "admin" ? [{ label: t("admin"), href: "/dashboard/admin", icon: Shield }] : []),
  ];

  const currentLang = LANGS.find(l => l.code === lang) ?? LANGS[0];

  function isActive(href: string) {
    return location === href || location.startsWith(href + "/");
  }

  return (
    <nav className="bg-white/95 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 lg:px-6" dir="ltr">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button onClick={() => navigate("/")} className="flex items-center shrink-0">
            <Logo className="text-xl" />
          </button>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <button
                key={link.href}
                onClick={() => navigate(link.href)}
                className={`relative flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                  isActive(link.href)
                    ? "text-teal-600 bg-teal-50"
                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                <link.icon className="w-4 h-4" />
                <span className={arClass}>{link.label}</span>
                {isActive(link.href) && (
                  <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-teal-500 rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-500 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors">
                  <Globe className="w-4 h-4" />
                  <span className="text-xs font-semibold tracking-wide">{currentLang.abbr}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                {LANGS.map(l => (
                  <DropdownMenuItem
                    key={l.code}
                    onClick={() => setLang(l.code)}
                    className={`gap-2 cursor-pointer ${lang === l.code ? "bg-teal-50 text-teal-700 font-medium" : ""}`}
                  >
                    <span className="text-xs font-mono font-bold text-gray-400 w-5">{l.abbr}</span>
                    <span className={l.code === "ar" ? "font-arabic" : ""}>{l.label}</span>
                    {lang === l.code && <Check className="ml-auto w-3.5 h-3.5 text-teal-500" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-navy-600 flex items-center justify-center text-white font-semibold text-sm shadow-sm">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-gray-700">{user.name.split(" ")[0]}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <div className="px-3 py-2.5">
                    <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-400 capitalize mt-0.5">{user.role}</p>
                  </div>
                  <DropdownMenuSeparator />
                  {user.role === "patient" && (
                    <DropdownMenuItem onClick={() => navigate("/favorites")} className="cursor-pointer">
                      <Heart className="w-4 h-4 mr-2 text-red-400" /> <span className={arClass}>{t("favorites")}</span>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => navigate("/profile")} className="cursor-pointer">
                    <User className="w-4 h-4 mr-2 text-gray-400" /> <span className={arClass}>{t("profile")}</span>
                  </DropdownMenuItem>
                  {user.role === "doctor" && (
                    <DropdownMenuItem onClick={() => navigate("/prescriptions")} className="cursor-pointer">
                      <FileText className="w-4 h-4 mr-2 text-blue-400" /> Ordonnances
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-500 cursor-pointer">
                    <LogOut className="w-4 h-4 mr-2" /> <span className={arClass}>{t("logout")}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => navigate("/login")} className="text-gray-600 font-medium">
                  <span className={arClass}>{t("signIn")}</span>
                </Button>
                <Button size="sm" onClick={() => navigate("/register")} className="bg-teal-600 hover:bg-teal-700 shadow-sm font-medium">
                  <span className={arClass}>{t("getStarted")}</span>
                </Button>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button className="md:hidden p-2 rounded-lg hover:bg-gray-50 text-gray-600" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 pb-4 pt-2" dir="ltr">
          <div className="space-y-1">
            {navLinks.map(link => (
              <button
                key={link.href}
                onClick={() => { navigate(link.href); setMobileOpen(false); }}
                className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm rounded-lg transition-colors ${
                  isActive(link.href) ? "bg-teal-50 text-teal-700 font-medium" : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <link.icon className={`w-4 h-4 ${isActive(link.href) ? "text-teal-500" : "text-gray-400"}`} />
                <span className={arClass}>{link.label}</span>
              </button>
            ))}

            <div className="border-t border-gray-100 pt-2 mt-2">
              <p className="text-xs text-gray-400 px-3 mb-2 flex items-center gap-1.5 font-medium uppercase tracking-wide">
                <Globe className="w-3 h-3" /> Language
              </p>
              <div className="flex gap-1.5">
                {LANGS.map(l => (
                  <button
                    key={l.code}
                    onClick={() => setLang(l.code)}
                    className={`flex-1 py-1.5 text-xs rounded-lg border transition-all font-semibold ${
                      lang === l.code
                        ? "bg-teal-600 text-white border-teal-600 shadow-sm"
                        : "border-gray-200 text-gray-500 hover:border-teal-300 hover:text-teal-600"
                    }`}
                  >
                    {l.abbr}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-100 pt-2 mt-2">
              {user ? (
                <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 rounded-lg hover:bg-red-50">
                  <LogOut className="w-4 h-4" /> <span className={arClass}>{t("logout")}</span>
                </button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => { navigate("/login"); setMobileOpen(false); }}><span className={arClass}>{t("signIn")}</span></Button>
                  <Button size="sm" className="flex-1 bg-teal-600 hover:bg-teal-700" onClick={() => { navigate("/register"); setMobileOpen(false); }}><span className={arClass}>{t("getStarted")}</span></Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
