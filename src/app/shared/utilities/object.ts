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

export function comparObject(object1: any, object2: any): boolean {
	if (!object1 || !object2) {
		return false;
	}
	if (typeof object1 !== typeof object2) {
		return false;
	}
	if (typeof object1 === 'function' || typeof object2 === 'function') {
		return false;
	}
	if (Array.isArray(object1) && Array.isArray(object2) && object1.length !== object2.length) {
		return false;
	}
	if (Object.keys(object1).length !== Object.keys(object2).length) {
		return false;
	}

	if (Array.isArray(object1)) {
		// loop through all array items and compare based on index, need to use recursion
		return object1.every((field: any, index) => comparObject(field, object2[index]));
	}

	if (
		typeof object1 === 'bigint' ||
		typeof object1 === 'boolean' ||
		typeof object1 === 'number' ||
		typeof object1 === 'string'
	) {
		return object1 === object2;
	}

	if (typeof object1 === 'object') {
		return deepEqual(object1, object2);
	}
	return true;
}

function deepEqual(object1: any, object2: any): boolean {
	const keys1 = Object.keys(object1);
	const keys2 = Object.keys(object2);
	if (keys1.length !== keys2.length) {
		return false;
	}
	for (const key of keys1) {
		const val1 = object1[key];
		const val2 = object2[key];
		const areObjects = typeof val1 === 'object' && typeof val2 === 'object';
		if ((areObjects && !deepEqual(val1, val2)) || (!areObjects && val1 !== val2)) {
			return false;
		}
	}
	return true;
}
