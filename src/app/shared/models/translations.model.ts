export type Translation = {
	[key in string]: TranslationDropdownValue;
};
export interface TranslationDropdownValue {
	[key: string]: string;
}
