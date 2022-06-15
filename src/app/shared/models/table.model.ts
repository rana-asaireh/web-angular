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
export interface TableRow extends Array<TableCell> {}
