export function downloadFile(fileName: string, object: any): void {
	const a = document.createElement('a');
	const objectUrl = URL.createObjectURL(object);
	a.href = objectUrl;
	a.download = fileName;
	a.click();
	URL.revokeObjectURL(objectUrl);
}
