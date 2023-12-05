export interface ApiItemData {
	sectionName: string;
	url: string;
	isInitialLoading?: boolean;
	isLastSection?: boolean;
	isCalled: boolean;
	isLoading: boolean;
	error?: string;
	data?: Object;
}
export type ApiItesmData = { [key in string]: ApiItemData };
