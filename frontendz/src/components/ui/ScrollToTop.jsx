import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  // Tagalog Comment: Kinukuha ang kasalukuyang path ng URL para mabantayan ang pagbabago
  const { pathname } = useLocation();

  // AUTOMATIC SCROLL TRIGGER ON PATH CHANGE
  useEffect(() => {
    // Tagalog Comment: Awtomatikong ibinabalik sa pinakataas (coordinate 0,0) ang scroll position ng browser
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export default ScrollToTop;
