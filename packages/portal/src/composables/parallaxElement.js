import { onMounted, onUnmounted } from 'vue';

// Can be used for full width element parallax effect
// add and remove scroll event listener on mounted/beforeDestroy and use this function as callback
export const useParallaxElement = (elementSelector) => {
  const getElement = () => document.querySelector(elementSelector);

  const parallaxElement = () => {
    const element = getElement();
    if (!element) {
      return;
    }

    // Fall back to 1 when the element has no measurable height yet (jsdom reports 0)
    const elementHeight = element.clientHeight || 1;

    const distanceElementToViewportTop = element.getBoundingClientRect().top;

    if (distanceElementToViewportTop < 0) {
      const translate = Math.min((-distanceElementToViewportTop / elementHeight) * 75, 75);
      element.style.transform = `translateY(${translate}%)`;
    }

    if (distanceElementToViewportTop > 0) {
      element.style.transform = '';
    }
  };

  onMounted(() => {
    window.addEventListener('scroll', parallaxElement, { passive: true });
    // Apply current state immediately, don't wait for the first scroll event
    parallaxElement();
  });

  onUnmounted(() => {
    window.removeEventListener('scroll', parallaxElement);
    const element = getElement();
    if (element) {
      element.style.transform = '';
    }
  });
};
