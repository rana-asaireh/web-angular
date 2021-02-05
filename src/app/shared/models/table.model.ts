export interface TableColumn {
	label: string;
}

export interface TableRow
	extends Array<
		string & {
			innerHtml?: string;
			EDIT?: boolean;
			DELETE?: boolean;
			ID?: boolean;
			value?: string;
		}
	> {}
