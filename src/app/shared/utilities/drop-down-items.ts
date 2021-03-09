export function populateDropDownItem(item: any, index: number, valueKey = 'value'): any {
	return {
		id: index,
		value: item[valueKey] || item.job_seeker || item.job_post || '',
		key: item._id,
	};
}
