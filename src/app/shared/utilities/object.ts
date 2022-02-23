export function isObjectId(value: string): boolean {
	return !!value.match(/^[0-9a-fA-F]{24}$/);
}

export function objectWithoutNullableData(object: any): any {
	const objectWithoutEmptyData = {};
	Object.keys(object)
		.filter((key: string) => {
			return object[key] !== '' && object[key] !== null && object[key] !== undefined;
		})
		.forEach((itemKey: string) => {
			objectWithoutEmptyData[itemKey] = object[itemKey];
		});
	return objectWithoutEmptyData;
}

/* listToHtmlTable([["header1","header2"],["col1_value", "col2_value"],["col1_value2", "col2_value"]]) */
export function listToHtmlTable(data: any): string {
	const result = ['<table class="w-100 table-striped">'];
	for (const row of data) {
		result.push('<tr>');
		for (const cell of row) {
			result.push(`<td>${cell}</td>`);
		}
		result.push('</tr>');
	}
	result.push('</table>');
	return result.join('');
}
