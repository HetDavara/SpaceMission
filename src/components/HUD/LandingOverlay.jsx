import React from 'react';
import { motion } from 'framer-motion';
import { Rocket, Sparkles } from 'lucide-react';
import { soundEngine } from '../../utils/soundEngine';

export function LandingOverlay({ onEnter }) {
  const handleEnter = () => {
    soundEngine.playClick();
    soundEngine.startAmbience('bvm');
    onEnter();
  };

  return (
    <motion.div
      className="landing-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div />
      <motion.div
        className="landing-center"
        initial={{ y: 28, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.25 }}
      >
        <div className="landing-eyebrow">
          <Sparkles size={14} />
          <span>Interactive 3D Campus &amp; Event Experience</span>
        </div>

        <div className="landing-college">BIRLA VISHVAKARMA MAHAVIDYALAYA</div>
        <h1 className="landing-udaan">UDAAN 2027</h1>
        <p className="landing-tagline">Where Innovation Meets Celebration</p>

        <button
          type="button"
          className="enter-btn"
          onClick={handleEnter}
          onMouseEnter={() => soundEngine.playHover()}
        >
          <Rocket size={18} />
          <span>ENTER EXPERIENCE</span>
        </button>
      </motion.div>
    </motion.div>
  );
}
