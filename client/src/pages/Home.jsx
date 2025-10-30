import React, { useEffect } from 'react'
import Hero from '../components/Hero'
import FeaturedDestination from '../components/FeaturedDestination'
import ExclusiveOffers from '../components/ExclusiveOffers'
import Testimonial from '../components/Testimonial'
import NewsLetter from '../components/NewsLetter'
import AboutQuickStay from '../components/AboutQuickStay'
// Footer removed to avoid duplication
import { useAppContext } from '../context/AppContext'

const Home = () => {
  const { scrollToFeedbackAfterNav, setScrollToFeedbackAfterNav, scrollToAboutAfterNav, setScrollToAboutAfterNav, scrollToTopAfterNav, setScrollToTopAfterNav } = useAppContext();

  useEffect(() => {
    if (scrollToFeedbackAfterNav) {
      // Small delay to ensure component is fully mounted
      const timer = setTimeout(() => {
        const element = document.getElementById("feedbacks");
        if (element) {
          element.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
        setScrollToFeedbackAfterNav(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [scrollToFeedbackAfterNav, setScrollToFeedbackAfterNav]);

  useEffect(() => {
    if (scrollToAboutAfterNav) {
      // Small delay to ensure component is fully mounted
      const timer = setTimeout(() => {
        const element = document.getElementById("about");
        if (element) {
          element.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
        setScrollToAboutAfterNav(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [scrollToAboutAfterNav, setScrollToAboutAfterNav]);

  useEffect(() => {
    if (scrollToTopAfterNav) {
      // Small delay to ensure component is fully mounted
      const timer = setTimeout(() => {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
        setScrollToTopAfterNav(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [scrollToTopAfterNav, setScrollToTopAfterNav]);

  return (
    <>
      <Hero />
      <FeaturedDestination />
      <ExclusiveOffers />
      <Testimonial />
      <NewsLetter />
      {/* Stay Inspired section added above AboutQuickStay */}
      <AboutQuickStay />
      {/* Footer removed to avoid duplication */}
    </>
  )
}

export default Home
