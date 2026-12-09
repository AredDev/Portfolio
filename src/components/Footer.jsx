import React, { useEffect, useRef, useState } from "react";
import { FiGithub, FiFacebook, FiLinkedin } from "react-icons/fi";
import { useLocation, Link } from "react-router-dom";
import ScrollReveal from "scrollreveal";
import { useLanguage } from "./LanguageContext";
import { usePortfolioData } from "../hooks/usePortfolioData";
import { DEFAULT_PROFILE } from "../data/defaultPortfolioData";
import { subscribeVisits, incrementVisit } from "../services/portfolioService";

const translations = {
  FR: {
    home: "Accueil",
    about: "À propos",
    contact: "Contact",
    slogan: (
      <>
        Développeur passionné, <br />
        je transforme vos idées en solutions digitales <br />
        modernes et <span className="text-orange">performantes.</span>
      </>
    ),
    tagline1: "Créons ensemble des applications web",
    tagline2: "qui allient performance et innovation.",
    scheduleCall: "Planifier un appel",
    scheduleCalendly: "Planifier dans Calendly",
    visits: "Visites",
  },
  EN: {
    home: "Home",
    about: "About",
    contact: "Contact",
    slogan: (
      <>
        Passionate developer, <br />
        I turn your ideas into digital solutions <br />
        modern and <span className="text-orange">high-performing.</span>
      </>
    ),
    tagline1: "Let's build web applications together",
    tagline2: "that combine performance and innovation.",
    scheduleCall: "Schedule a call",
    scheduleCalendly: "Schedule on Calendly",
    visits: "Visits",
  }
};

const Footer = () => {
  const { language } = useLanguage();
  const t = translations[language];
  const { profile } = usePortfolioData();
  const [visits, setVisits] = useState("...");
  const location = useLocation();
  const hasCountedRef = useRef(false);

  const phoneDisplay = profile?.phone || DEFAULT_PROFILE.phone;
  const phoneHref = `tel:${phoneDisplay.replace(/\s+/g, "")}`;
  const emailDisplay = profile?.email || DEFAULT_PROFILE.email;
  const calendlyUrl = profile?.calendly || DEFAULT_PROFILE.calendly;
  const githubUrl = profile?.github ?? DEFAULT_PROFILE.github;
  const facebookUrl = profile?.facebook ?? DEFAULT_PROFILE.facebook;
  const linkedinUrl = profile?.linkedin ?? "";

  const isCustomSloganFr =
    profile?.sloganFr && profile.sloganFr.trim() !== DEFAULT_PROFILE.sloganFr.trim();
  const isCustomSloganEn =
    profile?.sloganEn && profile.sloganEn.trim() !== DEFAULT_PROFILE.sloganEn.trim();
  const renderedSlogan =
    language === "EN"
      ? isCustomSloganEn
        ? profile.sloganEn
        : t.slogan
      : isCustomSloganFr
      ? profile.sloganFr
      : t.slogan;

  const currentYear = new Date().getFullYear();
  const copyrightBase = profile?.copyrightText || DEFAULT_PROFILE.copyrightText;
  const copyrightLabel =
    profile?.dynamicCopyrightYear !== false
      ? `© ${copyrightBase} ${currentYear}`
      : `© ${copyrightBase}`;

  useEffect(() => {
    const VISIT_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 heures exactes par appareil
    const now = Date.now();

    const getCookieVisitTime = () => {
      try {
        const match = document.cookie.match(/(?:^|;\s*)portfolio_last_visit=(\d+)/);
        return match ? parseInt(match[1], 10) : 0;
      } catch {
        return 0;
      }
    };

    const setCookieVisitTime = (ts) => {
      try {
        document.cookie = `portfolio_last_visit=${ts}; max-age=86400; path=/; SameSite=Lax`;
      } catch {
        // ignore cookie restrictions
      }
    };

    const localLast = parseInt(localStorage.getItem("lastVisitTime") || "0", 10) || 0;
    const cookieLast = getCookieVisitTime();
    const lastVisitTime = Math.max(localLast, cookieLast);
    const shouldIncrement = !lastVisitTime || now - lastVisitTime >= VISIT_WINDOW_MS;

    // Verrou synchrone AVANT la requête Firebase (évite tout double comptage si reload / multi-onglets)
    if (!hasCountedRef.current && shouldIncrement) {
      hasCountedRef.current = true;
      localStorage.setItem("lastVisitTime", now.toString());
      setCookieVisitTime(now);

      incrementVisit().catch((error) => {
        console.error("Erreur lors de l'incrémentation des visites :", error);
        if (lastVisitTime > 0) {
          localStorage.setItem("lastVisitTime", lastVisitTime.toString());
          setCookieVisitTime(lastVisitTime);
        } else {
          localStorage.removeItem("lastVisitTime");
        }
        hasCountedRef.current = false;
      });
    }

    // Mise à jour en temps réel via l'instance Firebase centralisée
    const unsubscribe = subscribeVisits(
      (data) => {
        setVisits(data?.total ?? 0);
      },
      (error) => {
        console.error("Erreur lecture compteur visites :", error);
      }
    );

    // ScrollReveal animations
    const sr = ScrollReveal({
      origin: "bottom",
      distance: "30px",
      duration: 1000,
      delay: 200,
      reset: true,
    });

    sr.reveal(".footer-logo", { origin: "left", delay: 300 });
    sr.reveal(".footer-nav", { origin: "right", delay: 400 });
    sr.reveal(".footer-slogan", { delay: 500 });
    sr.reveal(".footer-contact", { interval: 200, delay: 600 });
    sr.reveal(".footer-bottom", { delay: 800 });

    return () => {
      unsubscribe();
    };
  }, []);

  return (
    <footer id="contact" className="bg-black text-white px-4 md:px-16 py-12 md:py-16">
      {/* Header */}
      <div className="flex flex-row items-start justify-between mb-12 md:mb-16">
        <h2 className="text-3xl md:text-4xl font-bold footer-logo">
          <Link to="/">dera.</Link>
        </h2>

        <nav className="grid grid-cols-2 gap-x-12 gap-y-2 md:flex md:gap-8 lg:gap-12 text-right md:text-left footer-nav">
          <Link
            to="/"
            onClick={(e) => {
              if (location.pathname === "/") {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className="hover:text-orange-500 transition-colors text-xs sm:text-sm md:text-base"
          >
            {t.home}
          </Link>
          <Link to="/about" className="hover:text-orange-500 transition-colors text-xs sm:text-sm md:text-base">
            {t.about}
          </Link>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="hover:text-orange-500 transition-colors text-xs sm:text-sm md:text-base"
          >
            {t.contact}
          </a>
        </nav>
      </div>

      {/* Slogan */}
      <div className="mb-8 md:mb-28 footer-slogan">
        <h1 className="text-3xl lg:text-5xl font-bold leading-tight text-left md:text-center">
          {renderedSlogan}
        </h1>
      </div>

      {/* Contacts Mobile */}
      <div className="flex flex-col gap-4 mb-8 md:hidden footer-contact">
        <a
          href={phoneHref}
          className="inline-flex items-center gap-3 border border-white rounded-full px-6 py-3 hover:bg-white hover:text-black transition-colors duration-300 w-full"
        >
          <span className="text-xl">•</span>
          <span className="text-xs font-medium">{phoneDisplay}</span>
        </a>

        <a
          href={`mailto:${emailDisplay}`}
          className="inline-flex items-center gap-3 border border-white rounded-full px-6 py-3 hover:bg-white hover:text-black transition-colors duration-300 w-full"
        >
          <span className="text-xl">•</span>
          <span className="text-xs font-medium">@{emailDisplay.toUpperCase()}</span>
        </a>

        <a
          href={calendlyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 border border-orange-500 rounded-full px-6 py-3 hover:bg-orange-500 hover:text-white transition-colors duration-300 w-full bg-orange-500/10"
        >
          <span className="text-xl">•</span>
          <span className="text-xs font-medium uppercase tracking-wider">{t.scheduleCall}</span>
        </a>
      </div>

      {/* Bottom Section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 footer-contact">
        <div className="text-sm md:text-base text-gray-300">
          <p>{t.tagline1}</p>
          <p>{t.tagline2}</p>
        </div>

        <div className="hidden md:flex flex-row gap-4">
          <a
            href={phoneHref}
            className="inline-flex items-center gap-3 border border-white rounded-full px-6 py-3 hover:bg-white hover:text-black transition-colors duration-300"
          >
            <span className="text-xl">•</span>
            <span className="text-xs font-medium">{phoneDisplay}</span>
          </a>

          <a
            href={`mailto:${emailDisplay}`}
            className="inline-flex items-center gap-3 border border-white rounded-full px-6 py-3 hover:bg-white hover:text-black transition-colors duration-300"
          >
            <span className="text-xl">•</span>
            <span className="text-xs font-medium">@{emailDisplay.toUpperCase()}</span>
          </a>

          <a
            href={calendlyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 border border-white rounded-full px-6 py-3 hover:bg-white hover:text-black transition-colors duration-300"
          >
            <span className="text-xl">•</span>
            <span className="text-xs font-medium uppercase tracking-wider">{t.scheduleCalendly}</span>
          </a>
        </div>
      </div>

      {/* RÉSEAUX + COMPTEUR + COPYRIGHT */}
      <div className="mt-10 flex flex-col items-center gap-6 md:flex-row md:justify-between md:items-center footer-bottom">
        {/* Icônes sociales */}
        <div className="flex gap-4">
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-orange-500 hover:text-white transition-all duration-300"
              aria-label="GitHub"
            >
              <FiGithub className="w-5 h-5" />
            </a>
          )}
          {facebookUrl && (
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-orange-500 hover:text-white transition-all duration-300"
              aria-label="Facebook"
            >
              <FiFacebook className="w-5 h-5" />
            </a>
          )}
          {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-orange-500 hover:text-white transition-all duration-300"
              aria-label="LinkedIn"
            >
              <FiLinkedin className="w-5 h-5" />
            </a>
          )}
        </div>

        {/* Compteur de visites */}
        <div className="text-xs md:text-sm text-gray-400 text-center md:text-left">
          {t.visits} : <span className="font-medium">{visits}</span>
        </div>

        {/* Copyright */}
        <div className="text-xs md:text-sm text-gray-400 text-center md:text-right">
          {copyrightLabel}
        </div>
      </div>
    </footer>
  );
};

export default Footer;