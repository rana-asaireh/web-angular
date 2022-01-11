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

export function isNotNullable(item: any): boolean {
	if (typeof item !== 'undefined' && item !== null && item !== '') {
		return true;
	}
	return false;
}
