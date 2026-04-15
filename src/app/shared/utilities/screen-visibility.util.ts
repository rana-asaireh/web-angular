/**
 * Checks if a screen is visible based on the flat screen_visibility record.
 * Defaults to `true` if the key is not found (safe fallback).
 */
export const isScreenVisible = ({
	screenVisibility,
	key,
}: {
	screenVisibility?: Record<string, boolean>;
	key: string;
}): boolean => {
	return screenVisibility?.[key] ?? true;
};
