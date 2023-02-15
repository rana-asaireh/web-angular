/**
 * Download blob file by generating a psudo anchor with link to download
 * @param fileName fileName - file name with extenstion for the downloaded file
 * @param object object - Blob object to download
 */

export function downloadFileUsingBlob(fileName: string, object: any): void {
	const a = document.createElement('a');
	const objectUrl = URL.createObjectURL(object);
	a.href = objectUrl;
	a.download = fileName;
	a.click();
	URL.revokeObjectURL(objectUrl);
}

/**
 * Download blob file by generating a psudo anchor with link to download
 * @param fileName fileUlr - fileUlr
 * @param fileName fileName - fileName
 */

export function downloadFile(fileUlr: string, fileName?: string): void {
	const a = document.createElement('a');
	a.href = fileUlr;
	if (fileName) {
		a.download = fileName;
	}
	a.target = '_blank';
	a.click();
}
