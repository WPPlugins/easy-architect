/**
 * Convert HTML caption with paragraph tags to display format with line breaks.
 *
 * @example
 * // Takes: "<p>Line 1</p><p>Line 2</p>"
 * // Returns: "Line 1<br>Line 2"
 * const formatted = convertHtmlCaptionToDisplay("<p>Line 1</p><p>Line 2</p>");
 *
 * @param {string} htmlCaption The raw HTML caption string from the block.
 * @return {string}            The formatted caption with line breaks.
 */
export const convertHtmlCaptionToDisplay = ( htmlCaption ) => {
	if ( ! htmlCaption || typeof htmlCaption !== 'string' ) {
		return '';
	}
	let displayCaption = htmlCaption;
	// Convert </p> tags to <br> for line breaks (main purpose)
	displayCaption = displayCaption.replace( /<\/p>/gi, '<br>' );
	// Remove opening <p> tags
	displayCaption = displayCaption.replace( /<p[^>]*>/gi, '' );
	// Clean up any trailing <br> tags
	displayCaption = displayCaption.replace( /<br>\s*$/gi, '' );
	return displayCaption.trim();
};
