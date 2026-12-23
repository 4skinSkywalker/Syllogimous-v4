const SPECIAL_CHARS = "▄▓█▒□░▪■▫▀";
let specialCharIdx = 0;

function getNextSpecialChar() {
  specialCharIdx++;
  return SPECIAL_CHARS[specialCharIdx % SPECIAL_CHARS.length];
}

function selfType(element) {
  element.style.visibility = "visible";
  const speed = element.getAttribute("data-speed") || 25;
  const src = element.innerHTML;
  let srcIdx = 0;
  let dest = "";
  element.innerHTML = "⠀";
  
  const typer = () => {
    if (src.length + 1 === dest.length) {
      element.innerHTML = dest.slice(0, -1);
      return;
    }
    
    dest = (srcIdx === 0) ? dest : dest.slice(0, -1);
    dest += src[srcIdx] + getNextSpecialChar();
    srcIdx++;
    element.innerHTML = dest;
    setTimeout(typer, speed);
  };
  
  setTimeout(typer, 400);
}

function registerSelfTypeObserver() {
  const selfTypeObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        selfType(entry.target);
        selfTypeObserver.unobserve(entry.target);
      }
    });
  });

  const registerSelfTypeElements = () =>
    [...document.querySelectorAll(".self-type")]
      .filter(element => !element._selfTypeRegistered)
      .forEach(element => {
        selfTypeObserver.observe(element);
        element._selfTypeRegistered = true;
      });
  registerSelfTypeElements();

  const documentObserver = new MutationObserver(mutations => {
    for (const mutation of mutations) {
      if (mutation.target._selfTypeRegistered) {
        continue;
      }
      registerSelfTypeElements();
    }
  });

  documentObserver.observe(document.body, { subtree: true, childList: true });
}

function makeElementsClickableWithSpace() {
  [
    ...document.querySelectorAll("label"),
    ...document.querySelectorAll("a.btn")
  ].forEach(label => {
    label.addEventListener("keydown", function(event) {
      // Do not intercept keyboard input from controls nested inside a label.
      if (event.target === this && (event.keyCode === 32 || event.key === " ")) {
          event.preventDefault();
          this.click();
      }
    });
  })
}

// Keep native range values and their visual track fill in sync.
function initializeFormRanges() {
  function updateFormRange(range) {
    if (!range.matches('input[type="range"].form-range')) return;
    const bound = (text, fallback) => {
      const number = Number(text);
      return /^-?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?$/i.test(text) && Number.isFinite(number) ? number : fallback;
    };
    const min = bound(range.min, 0);
    const max = bound(range.max, 100);
    const value = range.valueAsNumber;
    const progress = max > min && Number.isFinite(value)
      ? Math.max(0, Math.min(100, (value - min) / (max - min) * 100))
      : 0;
    range.style.setProperty("--range-progress", `${progress}%`);
  }

  // Property assignments do not emit input events; expose an explicit refresh.
  window.AeonFlexx = window.AeonFlexx || {};
  window.AeonFlexx.updateFormRange = updateFormRange;

  const selector = 'input[type="range"].form-range';
  const updateWithin = root => {
    if (root.nodeType !== 1) return;
    if (root.matches(selector)) updateFormRange(root);
    root.querySelectorAll(selector).forEach(updateFormRange);
  };

  document.querySelectorAll(selector).forEach(updateFormRange);
  document.addEventListener("input", event => {
    if (event.target.matches && event.target.matches(selector)) updateFormRange(event.target);
  });
  document.addEventListener("reset", event => {
    // The reset event fires before the browser restores the default values.
    setTimeout(() => {
      if (!event.defaultPrevented) {
        Array.from(event.target.elements).filter(element => element.matches(selector)).forEach(updateFormRange);
      }
    }, 0);
  });
  // Angular and other frameworks can insert controls or update their attributes later.
  new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      if (mutation.type === "attributes") updateWithin(mutation.target);
      else mutation.addedNodes.forEach(updateWithin);
    });
  }).observe(document.documentElement, {
    subtree: true, childList: true, attributes: true,
    attributeFilter: ["class", "type", "min", "max", "value"]
  });
}

(function () {
  registerSelfTypeObserver();
  makeElementsClickableWithSpace();
  initializeFormRanges();
})();
