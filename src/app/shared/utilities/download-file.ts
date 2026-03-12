/**
 * Download blob file by generating a psudo anchor with link to download
 * @param fileName fileName - file name with extenstion for the downloaded file
 * @param object object - Blob object to download
 */

import { EXCEL_EXTENSIONS, IMAGE_EXTENSIONS, PDF_EXTENSIONS, VIDEO_EXTENSIONS } from '@shared/constants/inputs';
import { getCurrentLanguage } from './helpers';
import { apiPaths } from '@shared/api-paths';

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
 * @param fileKey fileKey
 */

export function downloadFile({ fileKey }: { fileKey: string }): void {
	const lang = getCurrentLanguage();
	window.open(apiPaths.files.downloadFile({ fileKey, lang }), '_blank');
}

/**
 * Opens a preview of the file in a new tab
 *
 * @param fileKey
 */
export function viewFile({ fileKey }: { fileKey: string }): void {
	const lang = getCurrentLanguage();
	const fileExtension = getFileExtension({ fileKey });
	if (fileExtension && EXCEL_EXTENSIONS.includes(fileExtension)) {
		window.open(apiPaths.files.downloadFile({ fileKey, lang }), '_blank');
	} else {
		window.open(apiPaths.files.viewFile({ fileKey, lang }), '_blank');
	}
}

export function isVideo(file: string): boolean {
	return (
		VIDEO_EXTENSIONS.includes(file.slice(-2)) ||
		VIDEO_EXTENSIONS.includes(file.slice(-3)) ||
		VIDEO_EXTENSIONS.includes(file.slice(-4)) ||
		VIDEO_EXTENSIONS.includes(file.slice(-5))
	);
}

export function getFileExtension({ fileKey }: { fileKey: string }): string {
	if (!fileKey) {
		return '';
	}
	const fileExtension = fileKey?.split('.')?.pop();
	return fileExtension ?? '';
}

export function isImage({ fileKey }: { fileKey: string }): boolean {
	return IMAGE_EXTENSIONS.includes(getFileExtension({ fileKey }));
}

export function isPdf(file: string): boolean {
	return PDF_EXTENSIONS.includes(file.slice(-3));
}
