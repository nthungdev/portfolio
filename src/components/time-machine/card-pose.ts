export const VISIBLE_BEHIND = 8;

export interface CardPose {
  visible: boolean;
  transform: string;
  opacity: string;
  dim: string;
  zIndex: string;
  pointerEvents: "none" | "auto";
  front: boolean;
}

export function computeCardPose(distance: number): CardPose {
  if (distance < -1.2 || distance > VISIBLE_BEHIND) {
    return {
      visible: false,
      transform: "",
      opacity: "0",
      dim: "0",
      zIndex: "0",
      pointerEvents: "none",
      front: false,
    };
  }

  let y: number;
  let z: number;
  let opacity: number;
  if (distance >= 0) {
    z = -distance * 150;
    y = -distance * 46;
    opacity = distance > 6 ? Math.max(0, 7 - distance) : 1;
  } else {
    z = -distance * 420;
    y = -distance * 30;
    opacity = Math.max(0, 1 + distance * 1.4);
  }

  return {
    visible: true,
    transform: `translate3d(0,${y.toFixed(1)}px,${z.toFixed(1)}px)`,
    opacity: opacity.toFixed(3),
    dim: Math.min(0.85, Math.max(0, distance) * 0.14).toFixed(3),
    zIndex: String(100 - Math.round(distance * 10)),
    pointerEvents: distance < -0.3 ? "none" : "auto",
    front: Math.abs(distance) < 0.5,
  };
}

export function applyCardPose(win: HTMLElement, distance: number): void {
  const pose = computeCardPose(distance);
  if (!pose.visible) {
    win.style.visibility = "hidden";
    return;
  }
  win.style.visibility = "visible";
  win.style.transform = pose.transform;
  win.style.opacity = pose.opacity;
  win.style.setProperty("--dim", pose.dim);
  win.style.zIndex = pose.zIndex;
  win.style.pointerEvents = pose.pointerEvents;
  if (pose.front) win.setAttribute("data-front", "");
  else win.removeAttribute("data-front");
}
