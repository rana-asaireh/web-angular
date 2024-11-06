export const setPagination = (
	pagination: { page: number; collectionSize: number; pageSize: number },
	modalInstance: any,
	params: { page?: number },
	totalDocs: number,
	pageSize: number = 10,
): void => {
	pagination.page = params.page || 1;
	pagination.collectionSize = totalDocs;
	pagination.pageSize = pageSize;
	modalInstance.pagination = pagination;
	modalInstance.loading = false;
};
