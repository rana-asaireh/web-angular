export interface InternalDataHubFieldView {
	type: string;
	key: string;
	label: string;
	parentKey?: string;
	translationsPrefix?: string;
}

export interface InternalDataHubData {
	[key: string]: any;
}
