export function correctPrecision(result: number) {
	const epsilon = 1e-10; // Small number to handle precision issues
	const roundedResult = Math.round(result);
	return Math.abs(result - roundedResult) < epsilon ? roundedResult : result;
}
