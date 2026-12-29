import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function LoadingScreen({ visible, progress }) {
  let stageLabel = 'Loading campus...';
  if (progress >= 45 && progress < 78) {
    stageLabel = 'Loading robot...';
  } else if (progress >= 78) {
    stageLabel = 'Loading environment...';
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="loading-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: 'easeInOut' }}
        >
          <div className="loading-ring">
            <div className="loading-ring-inner" />
          </div>
          <div className="loading-title">UDAAN 2027</div>
          <div className="loading-subtitle">INITIALIZING 3D EXPERIENCE...</div>
          <div
            style={{
              marginTop: 10,
              fontSize: '0.82rem',
              color: '#7dd3fc',
              letterSpacing: '0.08em',
            }}
          >
            {stageLabel} ({progress}%)
          </div>
          <div className="loading-bar-track">
            <div className="loading-bar-fill" style={{ width: `${progress}%` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
