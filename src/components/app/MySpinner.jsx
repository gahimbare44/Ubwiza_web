import React, { useState, useEffect } from "react";
import "./MySpinner.css";
/**
 * Spinner de loading personnalisé avec transition entre Inoviatech et Mubleco
 * @author Richard ngendakumana <richardngendakumana100@gmail.com>
 * @date 08/11/2025
 */

export default function MySpinner() {
  const [currentText, setCurrentText] = useState("Inoviatech");
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      // Animation de disparition
      setIsVisible(false);
      
      // Après la disparition, changer le texte et faire réapparaître
      setTimeout(() => {
        setCurrentText(prev => prev === "Inoviatech" ? "Mubleco" : "Inoviatech");
        setIsVisible(true);
      }, 300); // Transition
      
    }, 1500); // Change toutes les 1.5 secondes

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="spinner-overlay">
      <div className="spinner-container">
        <div className="spinner-wrapper">
          <div className="spinner-circle"></div>
          <div className={`spinner-text ${isVisible ? 'text-visible' : 'text-hidden'}`}>
            {currentText}
          </div>
        </div>
      </div>
    </div>
  );
}