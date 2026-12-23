/** The largest design in a link or a file, as JSON. A real one is under 20 KB. */
export const MAX_DESIGN_BYTES = 256 * 1024

/**
 * No design within the limit above needs a longer link, so a longer one is
 * rejected unread. Base64 adds a third. Deflate adds a few bytes per block to
 * data that it cannot compress, and the checksum has 3: 1 KB is more than enough.
 */
export const MAX_PAYLOAD_LENGTH = Math.ceil(((MAX_DESIGN_BYTES + 1024) * 4) / 3)

/**
 * Windows' command prompt accepts 8,191 characters, which have to hold the rest
 * of the install command too. PowerShell accepts more, but there npx also starts
 * the command prompt, with the same address and longer paths around it. That
 * takes about 350 characters with a long host name.
 */
export const MAX_INSTALL_PAYLOAD_LENGTH = 7000
