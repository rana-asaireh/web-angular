export function checkSectionIfExisted(schema: any, fields: any): boolean {
	let sectionExisted = false;
	Object.keys(schema).map((key: any) => {
		schema[key] = fields && key in fields;
		sectionExisted = sectionExisted || schema[key];
	});
	return sectionExisted;
}
