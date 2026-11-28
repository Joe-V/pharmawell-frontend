import { useState } from "react";
import { Menu, Moon, ShoppingCart, Sun, UserRound, X } from "lucide-react";
import { Link, NavLink } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../hooks/useTheme";

const navigation = [
  { label: "Home", to: "/" },
  { label: "Categories", to: "/categories" },
  { label: "Medicines", to: "/products" },
  { label: "About", to: "/#about" },
];

function Brand() {
  return (
    <Link
      to="/"
      className="flex shrink-0 items-center gap-2.5"
      aria-label="PharmaWell home"
    >
      <img
        src="/pharmawell-logo.png"
        alt=""
        className="h-12 w-12 object-contain"
      />
      <span className="leading-tight">
        <span className="block text-[1.45rem] font-bold tracking-[-0.04em] text-foreground">
          PharmaWell
        </span>
        <span className="block text-sm font-medium text-muted-foreground">
          Online Pharmacy
        </span>
      </span>
    </Link>
  );
}

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-navbar/95 shadow-[0_3px_14px_rgb(37_22_76_/_0.04)] backdrop-blur">
      <div className="mx-auto grid h-19.5 max-w-[1600px] grid-cols-[auto_1fr_auto] items-center gap-5 px-5 sm:px-8 xl:px-10">
        <Brand />
        <nav
          className="hidden items-center justify-center gap-7 lg:flex"
          aria-label="Primary navigation"
        >
          {navigation.map((item) =>
            item.label === "About" ? (
              <Link
                key={item.label}
                to={item.to}
                className="rounded-full px-5 py-2.5 text-base font-semibold text-foreground transition-colors hover:bg-primary-soft hover:text-primary"
              >
                {item.label}
              </Link>
            ) : (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `rounded-full px-5 py-2.5 text-base font-semibold transition-colors hover:bg-primary-soft hover:text-primary ${isActive ? "bg-primary-soft text-primary" : "text-foreground"}`
                }
              >
                {item.label}
              </NavLink>
            ),
          )}
        </nav>
        <div className="ml-auto flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="grid h-10 w-10 place-items-center rounded-full text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-halo"
          >
            {theme === "dark" ? (
              <Sun className="h-7 w-7" />
            ) : (
              <Moon className="h-6 w-6" />
            )}
          </button>
          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="relative grid h-11 w-11 place-items-center rounded-full text-primary transition-colors hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus-halo"
          >
            <ShoppingCart className="h-8 w-8" strokeWidth={2.25} />
            <span className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground">
              0
            </span>
          </Link>
          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover"
              >
                <UserRound className="h-4 w-4" />
                Profile
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full border border-primary/55 px-7 py-2.5 text-base font-bold text-primary transition-colors hover:bg-primary-soft"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-primary px-7 py-2.5 text-base font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            className="grid h-10 w-10 place-items-center rounded-lg text-primary hover:bg-primary-soft lg:hidden"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="border-t border-border bg-navbar px-5 py-4 lg:hidden">
          <nav
            className="mx-auto grid max-w-6xl gap-1"
            aria-label="Mobile navigation"
          >
            {navigation.map((item) =>
              item.label === "About" ? (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-4 py-3 font-bold text-foreground hover:bg-muted"
                >
                  {item.label}
                </Link>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-4 py-3 font-bold ${isActive ? "bg-primary-soft text-primary" : "text-foreground hover:bg-muted"}`
                  }
                >
                  {item.label}
                </NavLink>
              ),
            )}
            <div className="mt-2 flex gap-3 border-t border-border pt-4 md:hidden">
              {isAuthenticated ? (
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-center font-semibold text-primary-foreground"
                >
                  <UserRound className="h-4 w-4" />
                  Profile
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="flex-1 rounded-full border border-primary/55 px-4 py-2.5 text-center font-bold text-primary"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="flex-1 rounded-full bg-primary px-4 py-2.5 text-center font-bold text-primary-foreground"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
