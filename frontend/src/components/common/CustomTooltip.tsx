import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface CustomTooltipProps {
  children: React.ReactNode;
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export const CustomTooltip = ({
  children,
  content,
  position = 'top',
}: CustomTooltipProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [adjustedPosition, setAdjustedPosition] = useState(position);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isVisible || !triggerRef.current || !tooltipRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const padding = 8;

    let newPosition = position;
    let offsetX = 0;
    let offsetY = 0;

    // Flip logic
    if (position === 'top') {
      if (triggerRect.top - tooltipRect.height < padding) {
        newPosition = 'bottom';
      }
    } else if (position === 'bottom') {
      if (triggerRect.bottom + tooltipRect.height > viewportHeight - padding) {
        newPosition = 'top';
      }
    } else if (position === 'left') {
      if (triggerRect.left - tooltipRect.width < padding) {
        newPosition = 'right';
      }
    } else if (position === 'right') {
      if (triggerRect.right + tooltipRect.width > viewportWidth - padding) {
        newPosition = 'left';
      }
    }

    // Base coordinates
    let top = 0;
    let left = 0;

    if (newPosition === 'top' || newPosition === 'bottom') {
      left = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;

      if (left < padding) offsetX = padding - left;
      if (left + tooltipRect.width > viewportWidth - padding) {
        offsetX = viewportWidth - padding - (left + tooltipRect.width);
      }

      top =
        newPosition === 'top'
          ? triggerRect.top - tooltipRect.height - padding
          : triggerRect.bottom + padding;
    }

    if (newPosition === 'left' || newPosition === 'right') {
      top = triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2;

      if (top < padding) offsetY = padding - top;
      if (top + tooltipRect.height > viewportHeight - padding) {
        offsetY = viewportHeight - padding - (top + tooltipRect.height);
      }

      left =
        newPosition === 'left'
          ? triggerRect.left - tooltipRect.width - padding
          : triggerRect.right + padding;
    }

    setAdjustedPosition(newPosition);
    setOffset({ x: offsetX, y: offsetY });
    setCoords({
      top: top + window.scrollY + offsetY,
      left: left + window.scrollX + offsetX,
    });
  }, [isVisible, position]);

  const arrowClass = () => {
    const base = 'absolute w-0 h-0 border-4 border-transparent';

    switch (adjustedPosition) {
      case 'top':
        return `${base} top-full left-1/2 -translate-x-1/2 border-t-[rgba(128,128,128,0.4)]`;
      case 'bottom':
        return `${base} bottom-full left-1/2 -translate-x-1/2 border-b-[rgba(128,128,128,0.4)]`;
      case 'left':
        return `${base} left-full top-1/2 -translate-y-1/2 border-l-[rgba(128,128,128,0.4)]`;
      case 'right':
        return `${base} right-full top-1/2 -translate-y-1/2 border-r-[rgba(128,128,128,0.4)]`;
    }
  };

  return (
    <>
      <span
        ref={triggerRef}
        className='w-fit'
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
      >
        {children}
      </span>

      {isVisible &&
        createPortal(
          <div
            ref={tooltipRef}
            className="absolute z-9999 px-3 py-2 text-sm text-white whitespace-nowrap pointer-events-none"
            style={{
              top: coords.top,
              left: coords.left,
              background: 'rgba(128, 128, 128, 0.4)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-md)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            {content}
            <div className={arrowClass()} />
          </div>,
          document.body
        )}
    </>
  );
};
