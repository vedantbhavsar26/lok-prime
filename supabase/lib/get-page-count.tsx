export const getPageCount = (
	count: number | undefined | null,
	pageSize: number | undefined | null,
) => {
	return Math.ceil((count || 0) / (pageSize || 1));
};
