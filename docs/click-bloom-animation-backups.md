# Click Bloom Animation Backups

## Before Removing The Final Hold

This is the click bloom keyframe scheme used before the "do not freeze before disappearing" change.

```css
.click-bloom-orbit {
  animation: click-bloom-orbit 840ms cubic-bezier(0.18, 0.74, 0.28, 1) var(--bloom-delay) forwards;
}

.click-bloom-burst-petal {
  animation: click-bloom-scatter 840ms cubic-bezier(0.18, 0.74, 0.28, 1) var(--bloom-delay) forwards;
}

@keyframes click-bloom-orbit {
  0% {
    transform: rotate(0deg);
  }

  74%,
  82%,
  100% {
    transform: rotate(var(--bloom-orbit));
  }
}

@keyframes click-bloom-scatter {
  0% {
    opacity: 0.92;
    transform: translate(-50%, -50%) translate(0, 0) rotate(0deg) scale(1);
  }

  74% {
    opacity: 0.92;
    transform: translate(-50%, -50%) translate(var(--bloom-dx), var(--bloom-dy)) rotate(0deg) scale(1.08);
  }

  82% {
    opacity: 0.72;
    transform: translate(-50%, -50%) translate(var(--bloom-dx), var(--bloom-dy)) rotate(0deg) scale(1.08);
  }

  100% {
    opacity: 0;
    transform: translate(-50%, -50%) translate(var(--bloom-dx), var(--bloom-dy)) rotate(0deg) scale(1.08);
  }
}
```
