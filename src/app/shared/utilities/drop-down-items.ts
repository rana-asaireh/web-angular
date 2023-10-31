export function populateDropDownItem(item: any, index: number, valueKey = 'value', language = 'EN'): any {
	return {
		id: index,
		value:
			item.translations?.[language]?.[valueKey] ||
			item[valueKey] ||
			item.translations?.[language]?.job_seeker ||
			item.job_seeker ||
			item.translations?.[language]?.job_post ||
			item.job_post ||
			'',
		key: item._id,
	};
}

export function populateDropDownItems(listArray: any, key?: string): any {
	return listArray.map((item: any, index: number) => {
		return {
			id: index,
			key: item._id,
			value: key
				? item[key]
				: item.job_post || item.job_seeker || item.name || item.first_name + ' ' + item.last_name,
		};
	});
}
