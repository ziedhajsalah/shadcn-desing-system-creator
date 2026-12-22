/** The largest design a link can hold, as JSON. A real one is under 20 KB. */
export const MAX_DESIGN_BYTES = 256 * 1024

/**
 * No design within the limit above needs a longer link, so a longer one is
 * rejected unread. Base64 adds a third. Deflate adds a few bytes per block to
 * data that it cannot compress: 1 KB is more than enough.
 */
export const MAX_PAYLOAD_LENGTH = Math.ceil(((MAX_DESIGN_BYTES + 1024) * 4) / 3)

/**
 * Windows' command prompt accepts about 8,000 characters, which have to hold
 * the rest of the install command too.
 */
export const MAX_INSTALL_PAYLOAD_LENGTH = 7000
