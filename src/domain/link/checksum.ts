/**
 * Finds links that were damaged on their way. Without it, about one in ten links
 * with a wrong character opens, as a slightly different design.
 *
 * It finds accidents only. Anyone can calculate it, so against links that someone
 * made on purpose, `parseDesign` stays the check.
 */

const CHECKSUM_BYTES = 3

/** Puts the checksum after the bytes. */
export function addChecksum(bytes: Uint8Array): Uint8Array {
  const sum = crc24(bytes)
  const result = new Uint8Array(bytes.length + CHECKSUM_BYTES)
  result.set(bytes)
  // The highest byte first. Only then is the promise of `crc24` also true for a
  // change that touches both the last of the bytes and the checksum.
  result.set([sum >> 16, (sum >> 8) & 0xff, sum & 0xff], bytes.length)
  return result
}

/** Gives the bytes without their checksum, or null if the two do not belong together. */
export function removeChecksum(bytes: Uint8Array): Uint8Array | null {
  const end = bytes.length - CHECKSUM_BYTES
  if (end < 0) return null
  const [high = 0, middle = 0, low = 0] = bytes.subarray(end)
  const data = bytes.subarray(0, end)
  return crc24(data) === ((high << 16) | (middle << 8) | low) ? data : null
}

/**
 * The CRC-24 of OpenPGP (RFC 9580, section 6.1). It finds every change within 24
 * bits next to each other, which is four characters of a link. A longer CRC that
 * is cut off, or a hash, finds such a change very probably, but not always.
 */
export function crc24(bytes: Uint8Array): number {
  let crc = 0xb704ce
  for (const byte of bytes) {
    crc ^= byte << 16
    for (let bit = 0; bit < 8; bit++) {
      crc <<= 1
      if (crc & 0x1000000) crc ^= 0x1864cfb
    }
  }
  return crc
}
