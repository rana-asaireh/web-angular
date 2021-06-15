export function populateDropDownItem(item: any, index: number, valueKey = 'value'): any {
	return {
		id: index,
		value: item[valueKey] || item.job_seeker || item.job_post || '',
		key: item._id,
	};
}

export function populateDropDownItems(listArray: any): any {
	return listArray.map((item: any, index: number) => {
		return {
			id: index,
			key: item._id,
			value: item.job_post || item.job_seeker || item.name || item.first_name + ' ' + item.last_name,
		};
	});
}
