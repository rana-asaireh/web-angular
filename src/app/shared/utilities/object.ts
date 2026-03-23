export function isObjectId(value: string): boolean {
	return !!value.match(/^[0-9a-fA-F]{24}$/);
}

export function objectDeepCopy<T>(object: T): T {
	return JSON.parse(JSON.stringify(object));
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

export function deepEqual(firstObject: object, secondObject: object): boolean {
	return JSON.stringify(firstObject) === JSON.stringify(secondObject);
}

export function isNotNullable(item: any): boolean {
	if (typeof item !== 'undefined' && item !== null && item !== '') {
		return true;
	}
	return false;
}
export function compareObject(object1: any, object2: any): boolean {
	if (object1 === undefined || object2 === undefined) {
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
		return object1.every((field, index) => compareObject(field, object2[index]));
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
		const keys = Object.keys(object1);
		if (keys.length) {
			return keys.every(key => {
				return compareObject(object1[key], object2[key]);
			});
		}
	}
	return true;
}

export function objectWithoutNullableDataV2(object: any): any {
	const objectWithoutEmptyData = {};
	Object.keys(object)
		.filter((key: string) => {
			return (
				(typeof object[key] !== 'object' && !!object[key]) ||
				(typeof object[key] === 'object' && !!object[key] && Object.keys(object[key]).length)
			);
		})
		.forEach((itemKey: string) => {
			objectWithoutEmptyData[itemKey] = object[itemKey];
		});
	return objectWithoutEmptyData;
}
export function allObjectPropertiesAreNull(object: any): boolean {
	if (object) {
		return Object.values(object).every(value => value === null);
	}
	//Object is null|undefined
	return true;
}

export const isEmptyObjectId = ({ id }: { id?: string }): boolean => {
	return !!id && /^0+$/.test(id);
};
