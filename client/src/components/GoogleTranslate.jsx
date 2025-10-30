import React, { useEffect } from "react";
import "../custom-google-translate.css";

export default function GoogleTranslate() {
  useEffect(() => {
    // Prevent adding the script multiple times
    if (!document.getElementById("google-translate-script")) {
      const addScript = document.createElement("script");
      addScript.id = "google-translate-script";
      addScript.src =
        "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      document.body.appendChild(addScript);

      window.googleTranslateElementInit = () => {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: "en",
            includedLanguages: "en,ta,hi,te,ml,kn,ur,gu,ja,fr,es,de,ar,zh",
            layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
            autoDisplay: false,
            multilanguagePage: true
          },
          "google_translate_element"
        );
      };
    }
  }, []);

  return (
    <div 
      id="google_translate_element"
      className="google-translate-container"
    />
  );
}
