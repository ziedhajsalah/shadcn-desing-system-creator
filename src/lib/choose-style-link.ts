/** The id of the title above the styles on the home page. */
export const STARTING_STYLES_ID = "starting-styles"

/**
 * Where people choose the style of a new design, from anywhere in the app. For a
 * router `Link`.
 */
export const CHOOSE_STYLE_LINK = { to: "/", hash: STARTING_STYLES_ID } as const
