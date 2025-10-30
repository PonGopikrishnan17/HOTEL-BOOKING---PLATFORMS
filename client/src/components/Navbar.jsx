import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import { SignInButton, UserButton } from "@clerk/clerk-react";
import { useAppContext } from "../context/AppContext";
import GoogleTranslate from "./GoogleTranslate";

const BookIcon = () => (
  <svg
    className="w-4 h-4 text-gray-700"
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    fill="none"
    viewBox="0 0 24 24"
  >
    <path
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M5 19V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v13H7a2 2 0 0 0-2 2Zm0 0a2 2 0 0 0 2 2h12M9 3v14m7 0v4"
    />
  </svg>
);

const Navbar = () => {
  const { scrollToFeedbackAfterNav, setScrollToFeedbackAfterNav, scrollToAboutAfterNav, setScrollToAboutAfterNav } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Hotels", path: "/hotels" },
    { name: "Experience", path: "#feedbacks" },
    { name: "About", path: "#about" },
  ];

  const scrollToAbout = () => {
    if (location.pathname !== "/") {
      setScrollToAboutAfterNav(true);
      navigate("/");
    } else {
      const element = document.getElementById("about");
      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        // Remove focus from any focused element to prevent cursor glitch
        if (document.activeElement && document.activeElement !== document.body) {
          document.activeElement.blur();
        }
      }
    }
  };

  const scrollToFeedbacks = (event) => {
    if (event) {
      event.preventDefault();
    }
    if (location.pathname !== "/") {
      setScrollToFeedbackAfterNav(true);
      navigate("/");
    } else {
      const element = document.getElementById("feedbacks");
      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }
  };

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const { user, isOwner, setShowHotelReg, isOwnerLoading } =
    useAppContext();

  useEffect(() => {
    if (location.pathname !== "/") {
      setIsScrolled(true);
      return;
    } else {
      setIsScrolled(false);
    }
    setIsScrolled((prev) => (location.pathname !== "/" ? true : prev));

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);

  return (
    <nav
      className={`fixed top-0 left-0 w-full flex items-center justify-between px-4 md:px-16 lg:px-24 xl:px-32 transition-all duration-500 z-[9999] ${
        isScrolled
          ? "bg-white/80 shadow-md text-gray-700 backdrop-blur-lg py-3 md:py-4 scrolled"
          : "py-4 md:py-6"
      }`}
    >
      {/* Logo */}
      <Link to="/">
        <img
          src={assets.logo}
          alt="logo"
          className={`h-9 ${isScrolled && "invert opacity-80"}`}
        />
      </Link>

      {/* Desktop Nav */}
      <div className="hidden md:flex items-center gap-4 lg:gap-8">
        {navLinks.map((link, i) =>
          link.name === "Experience" ? (
            <button
              key={i}
              onClick={scrollToFeedbacks}
              className={`group flex flex-col gap-0.5 ${
                isScrolled ? "text-gray-700" : "text-white"
              }`}
            >
              {link.name}
              <div
                className={`${
                  isScrolled ? "bg-gray-700" : "bg-white"
                } h-0.5 w-0 group-hover:w-full transition-all duration-300`}
              />
            </button>
          ) : link.name === "About" ? (
            <button
              key={i}
              onClick={scrollToAbout}
              className={`group flex flex-col gap-0.5 cursor-pointer ${
                isScrolled ? "text-gray-700" : "text-white"
              }`}
            >
              {link.name}
              <div
                className={`${
                  isScrolled ? "bg-gray-700" : "bg-white"
                } h-0.5 w-0 group-hover:w-full transition-all duration-300`}
              />
            </button>
          ) : (
            <Link
              key={i}
              to={link.path}
              className={`group flex flex-col gap-0.5 ${
                isScrolled ? "text-gray-700" : "text-white"
              }`}
            >
              {link.name}
              <div
                className={`${
                  isScrolled ? "bg-gray-700" : "bg-white"
                } h-0.5 w-0 group-hover:w-full transition-all duration-300`}
              />
            </Link>
          )
        )}
        {user && !isOwnerLoading && (
          <div className="flex items-center gap-2">
            {/* User Role Badge */}
            <span
              className={`px-2 py-1 text-xs rounded-full ${
                user.role === "admin"
                  ? "bg-red-100 text-red-700"
                  : user.role === "hotelOwner"
                  ? "bg-green-100 text-green-700"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {user.role === "admin"
                ? "ADMIN"
                : user.role === "hotelOwner"
                ? "OWNER"
                : "USER"}
            </span>

            {/* Role-specific Actions */}
            {user.role === "admin" && (
              <>
                <button
                  className="border px-4 py-1 text-sm font-light rounded-full cursor-pointer transition-all bg-red-600 text-white border-red-600 hover:bg-red-700"
                  onClick={() => navigate("/admin")}
                >
                  Admin Panel
                </button>
              </>
            )}

            {(localStorage.getItem('selectedRole') || user?.role || 'user') === "hotelOwner" && (
              <>
                <button
                  className={`border px-4 py-1 text-sm font-light rounded-full cursor-pointer ${
                    isScrolled ? "text-black border-black" : "text-white border-white"
                  } transition-all hover:bg-opacity-10 hover:bg-gray-500`}
                  onClick={() => navigate("/owner")}
                >
                  Dashboard
                </button>
              </>
            )}

            {user.role === "user" && (
              <button
                className={`border px-4 py-1 text-sm font-light rounded-full cursor-pointer ${
                  isScrolled ? "text-black border-black" : "text-white border-white"
                } transition-all hover:bg-opacity-10 hover:bg-gray-500`}
                onClick={() => navigate("/rooms")}
              >
                Browse Hotels
              </button>
            )}
          </div>
        )}
      </div>

      {/* Desktop Right */}
      <div className="hidden md:flex items-center gap-4">
        <div className="google-translate-wrapper">
          <GoogleTranslate />
        </div>
        
        {user ? (
          <UserButton>
            <UserButton.MenuItems>
              <UserButton.Action
                label="My Bookings"
                labelIcon={<BookIcon />}
                onClick={() => navigate("/my-bookings")}
              />
            </UserButton.MenuItems>
          </UserButton>
        ) : (
          <SignInButton mode="modal">
            <button className="bg-black text-white px-8 py-2.5 rounded-full ml-4 transition-all duration-500">
              Login
            </button>
          </SignInButton>
        )}
      </div>

      {/* Mobile Menu Button */}

      <div className="flex items-center gap-3 md:hidden">
        {user && (
          <UserButton>
            <UserButton.MenuItems>
              <UserButton.Action
                label="My Bookings"
                labelIcon={<BookIcon />}
                onClick={() => navigate("/my-bookings")}
              />
            </UserButton.MenuItems>
          </UserButton>
        )}

        <img
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          src={assets.menuIcon}
          alt=""
          className={`${isScrolled && "invert"} h-4 cursor-pointer`}
        />
      </div>

      {/* Mobile Menu */}
      <div
        className={`fixed top-0 left-0 w-full h-screen bg-white text-base flex flex-col md:hidden items-center justify-center gap-6 font-medium text-gray-800 transition-all duration-500 z-[9999] ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          className="absolute top-4 right-4 cursor-pointer"
          onClick={() => setIsMenuOpen(false)}
        >
          <img src={assets.closeIcon} alt="close-menu" className="h-6.5" />
        </button>

        {navLinks.map((link, i) =>
          link.name === "Experience" ? (
            <button
              key={i}
              onClick={(event) => {
                scrollToFeedbacks(event);
                setIsMenuOpen(false);
              }}
            >
              {link.name}
            </button>
          ) : link.name === "About" ? (
            <button
              key={i}
              onClick={() => {
                scrollToAbout();
                setIsMenuOpen(false);
              }}
            >
              {link.name}
            </button>
          ) : (
            <Link
              key={i}
              to={link.path}
              onClick={() => setIsMenuOpen(false)}
            >
              {link.name}
            </Link>
          )
        )}

        {user && !isOwnerLoading && (
          <div className="flex flex-col gap-2 items-center">
            {/* User Role Badge */}
            <span
              className={`px-3 py-1 text-xs rounded-full ${
                user.role === "admin"
                  ? "bg-red-100 text-red-700"
                  : user.role === "hotelOwner"
                  ? "bg-green-100 text-green-700"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {user.role === "admin"
                ? "ADMIN"
                : user.role === "hotelOwner"
                ? "OWNER"
                : "USER"}
            </span>

            {/* Role-specific Actions */}
            {user.role === "admin" && (
              <div className="flex flex-col gap-2 items-center">
                <button
                  className="border px-4 py-1 text-sm font-light rounded-full cursor-pointer transition-all bg-red-600 text-white border-red-600"
                  onClick={() => navigate("/admin")}
                >
                  Admin Panel
                </button>
                <button
                  className="border px-4 py-1 text-sm font-light rounded-full cursor-pointer transition-all"
                  onClick={() => navigate("/hotels")}
                >
                  Hotels
                </button>
              </div>
            )}

            {(localStorage.getItem('selectedRole') || user?.role || 'user') === "hotelOwner" && (
              <>
                <button
                  className="border px-4 py-1 text-sm font-light rounded-full cursor-pointer transition-all"
                  onClick={() => navigate("/owner")}
                >
                  Dashboard
                </button>
                <button
                  className="border px-4 py-1 text-sm font-light rounded-full cursor-pointer transition-all"
                  onClick={() => navigate("/hotels")}
                >
                  Hotels
                </button>
              </>
            )}

            {user.role === "user" && (
              <button
                className="border px-4 py-1 text-sm font-light rounded-full cursor-pointer transition-all"
                onClick={() => navigate("/rooms")}
              >
                Browse Hotels
              </button>
            )}
          </div>
        )}

        {!user && (
          <SignInButton mode="modal">
            <button className="bg-black text-white px-8 py-2.5 rounded-full transition-all duration-500">
              Login
            </button>
          </SignInButton>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
