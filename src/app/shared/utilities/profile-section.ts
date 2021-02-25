export function checkSectionIfExisted(schema: any, fields: any): any[] {
	let sectionExisted = false;
	Object.keys(schema).map((key: any) => {
		schema[key].existed = fields && key in fields;
		sectionExisted = sectionExisted || schema[key].existed;
	});
	return [sectionExisted, schema];
}
