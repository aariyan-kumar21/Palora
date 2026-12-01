import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

export interface BottomSheetHandle {
  animateClose: () => void;
}

export interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  scrollRef: React.RefObject<HTMLDivElement>;
  sheetClassName?: string;
  backdropClassName?: string;
  hideBackdrop?: boolean;
  dragZoneSelector?: string;
  children: React.ReactNode;
}

export const isMobileViewport = () =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 767.98px)').matches;

export const isReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const BottomSheet = forwardRef<BottomSheetHandle, BottomSheetProps>(
  (
    {
      isOpen,
      onClose,
      scrollRef,
      sheetClassName = '',
      backdropClassName = '',
      hideBackdrop = false,
      dragZoneSelector = '.bottom-sheet__handle',
      children
    },
    ref
  ) => {
    const backdropRef = useRef<HTMLDivElement>(null);
    const sheetRef = useRef<HTMLDivElement>(null);
    const closingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const rafRef = useRef<number>(0);
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    const dragRef = useRef<{
      startX: number;
      startY: number;
      lastY: number;
      lastT: number;
      vy: number;
      dragY: number;
      fromHandle: boolean;
      active: boolean;
      lockedOut: boolean;
    } | null>(null);

    const animateClose = () => {
      if (closingTimerRef.current) return;
      const sheet = sheetRef.current;
      const backdrop = backdropRef.current;

      if (!isMobileViewport() || !sheet || isReducedMotion()) {
        onCloseRef.current();
        return;
      }

      sheet.style.transition = 'transform 250ms ease-out';
      sheet.style.transform = 'translateY(100%)';
      if (backdrop && !hideBackdrop) {
        backdrop.style.transition = 'opacity 250ms ease-out';
        backdrop.style.opacity = '0';
      }

      closingTimerRef.current = setTimeout(() => {
        closingTimerRef.current = null;
        onCloseRef.current();
      }, 250);
    };

    useImperativeHandle(ref, () => ({ animateClose }), [hideBackdrop]);

    useEffect(() => {
      if (closingTimerRef.current) {
        clearTimeout(closingTimerRef.current);
        closingTimerRef.current = null;
      }

      const sheet = sheetRef.current;
      const backdrop = backdropRef.current;

      if (isOpen) {
        if (scrollRef.current) {
          scrollRef.current.scrollTop = 0;
        }
        if (isMobileViewport() && sheet) {
          if (isReducedMotion()) {
            sheet.style.transition = 'none';
            sheet.style.transform = 'translateY(0px)';
            if (backdrop && !hideBackdrop) {
              backdrop.style.transition = 'none';
              backdrop.style.opacity = '1';
            }
          } else {
            sheet.style.transition = 'none';
            sheet.style.transform = 'translateY(100%)';
            if (backdrop && !hideBackdrop) {
              backdrop.style.transition = 'none';
              backdrop.style.opacity = '0';
            }
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                if (!sheetRef.current) return;
                sheetRef.current.style.transition =
                  'transform 300ms cubic-bezier(0.22, 0.61, 0.36, 1)';
                sheetRef.current.style.transform = 'translateY(0px)';
                if (backdropRef.current && !hideBackdrop) {
                  backdropRef.current.style.transition =
                    'opacity 300ms cubic-bezier(0.22, 0.61, 0.36, 1)';
                  backdropRef.current.style.opacity = '1';
                }
              });
            });
          }
        }
      } else {
        if (sheet) {
          sheet.style.transition = '';
          sheet.style.transform = '';
        }
        if (backdrop) {
          backdrop.style.transition = '';
          backdrop.style.opacity = '';
        }
      }
    }, [isOpen, hideBackdrop, scrollRef]);

    useEffect(() => {
      const sheet = sheetRef.current;
      if (!sheet) return;
      const onTouchMove = (e: TouchEvent) => {
        if (dragRef.current?.active) {
          e.preventDefault();
        }
      };
      sheet.addEventListener('touchmove', onTouchMove, { passive: false });
      return () => {
        sheet.removeEventListener('touchmove', onTouchMove);
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        if (closingTimerRef.current) clearTimeout(closingTimerRef.current);
      };
    }, []);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isMobileViewport() || closingTimerRef.current || !isOpen) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const fromHandle = !!target.closest(dragZoneSelector);
      // Never start a drag from interactive elements (unless inside a non-button drag zone;
      // buttons/inputs/links inside dragZone like close X or card buttons are always excluded)
      if (target.closest('input, textarea, button, a, select')) return;

      const now = performance.now();
      dragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        lastY: e.clientY,
        lastT: now,
        vy: 0,
        dragY: 0,
        fromHandle,
        active: false,
        lockedOut: false
      };
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.lockedOut) return;

      const sheet = sheetRef.current;
      const backdrop = backdropRef.current;
      if (!sheet) return;

      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;

      if (!drag.active) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dx) > Math.abs(dy)) {
          drag.lockedOut = true;
          return;
        }

        if (!drag.fromHandle) {
          const scrollTop = scrollRef.current ? scrollRef.current.scrollTop : 0;
          if (scrollTop > 0) {
            drag.startY = e.clientY;
            drag.lastY = e.clientY;
            drag.lastT = performance.now();
            return;
          }
          if (dy < 0) {
            drag.lockedOut = true;
            return;
          }
        }

        drag.active = true;
        sheet.style.transition = 'none';
        if (backdrop && !hideBackdrop) {
          backdrop.style.transition = 'none';
        }
      }

      const rawY = e.clientY - drag.startY;
      const dragY = rawY < 0 ? rawY * 0.2 : rawY;

      const now = performance.now();
      const dt = Math.max(now - drag.lastT, 1);
      drag.vy = (e.clientY - drag.lastY) / dt;
      drag.lastY = e.clientY;
      drag.lastT = now;
      drag.dragY = dragY;

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        if (!sheetRef.current) return;
        sheetRef.current.style.transform = `translateY(${dragY.toFixed(1)}px)`;
        if (backdropRef.current && !hideBackdrop) {
          const sheetH = sheetRef.current.offsetHeight || 500;
          const bdOpacity = Math.max(0, Math.min(1, 1 - Math.max(0, dragY) / sheetH));
          backdropRef.current.style.opacity = bdOpacity.toFixed(3);
        }
      });
    };

    const handlePointerUpOrCancel = () => {
      const drag = dragRef.current;
      if (!drag) return;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }

      const wasActive = drag.active;
      const finalDragY = drag.dragY;
      const finalVy = drag.vy;
      dragRef.current = null;

      if (!wasActive) return;

      const sheet = sheetRef.current;
      const backdrop = backdropRef.current;
      if (!sheet) return;

      const sheetH = sheet.offsetHeight || 500;
      if (finalDragY > sheetH * 0.25 || finalVy > 0.5) {
        animateClose();
      } else if (isReducedMotion()) {
        sheet.style.transition = 'none';
        sheet.style.transform = 'translateY(0px)';
        if (backdrop && !hideBackdrop) {
          backdrop.style.transition = 'none';
          backdrop.style.opacity = '1';
        }
      } else {
        sheet.style.transition = 'transform 300ms cubic-bezier(0.22, 0.61, 0.36, 1)';
        sheet.style.transform = 'translateY(0px)';
        if (backdrop && !hideBackdrop) {
          backdrop.style.transition = 'opacity 300ms cubic-bezier(0.22, 0.61, 0.36, 1)';
          backdrop.style.opacity = '1';
        }
      }
    };

    return (
      <>
        <div
          ref={backdropRef}
          className={`bottom-sheet__backdrop ${backdropClassName}${hideBackdrop ? ' is-hidden' : ''}`.trim()}
          aria-hidden="true"
          onClick={animateClose}
        />
        <div
          ref={sheetRef}
          className={`bottom-sheet ${sheetClassName}`.trim()}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrCancel}
          onPointerCancel={handlePointerUpOrCancel}
        >
          <div className="bottom-sheet__handle" aria-hidden="true">
            <span className="bottom-sheet__handle-bar" />
          </div>
          {children}
        </div>
      </>
    );
  }
);

BottomSheet.displayName = 'BottomSheet';
export default BottomSheet;
