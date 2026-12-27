/** DOM nodes registered by the UI layer; HotspotProjector moves them, outside React, once per frame. */
export const hotspotNodes = new Map<string, HTMLElement>()
