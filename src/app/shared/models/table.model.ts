export interface TableColumn {
	label: string;
}

export interface TableCell {
	innerHtml?: string;
	EDIT?: boolean;
	DELETE?: boolean;
	value?: string;
	HIDDEN?: boolean;
	isLink?: boolean;
}
// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface TableRow extends Array<TableCell> {}
