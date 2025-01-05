/**
 * Download blob file by generating a psudo anchor with link to download
 * @param fileName fileName - file name with extenstion for the downloaded file
 * @param object object - Blob object to download
 */

import { ActivatedRoute, Router } from '@angular/router';
import { getAlpha } from './url';
import { IMAGE_EXTENSIONS, PDF_EXTENSIONS, VIDEO_EXTENSIONS } from '@shared/constants/inputs';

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

export function viewFile(fileKey: string, route?: ActivatedRoute, router?: Router): void {
	const queryParams = { fileKey };
	const url = router?.createUrlTree([`${getAlpha()}/viewer`], { queryParams, relativeTo: route }).toString();
	window.open(url, '_blank');
}

export function isVideo(file: string): boolean {
	return (
		VIDEO_EXTENSIONS.includes(file.slice(-2)) ||
		VIDEO_EXTENSIONS.includes(file.slice(-3)) ||
		VIDEO_EXTENSIONS.includes(file.slice(-4)) ||
		VIDEO_EXTENSIONS.includes(file.slice(-5))
	);
}

export function getFileExtension({ fileKey }: { fileKey: string }): string | undefined | null {
	if (!fileKey) {
		return null;
	}
	const parts = fileKey.split('.');
	return parts.length > 1 ? parts.pop() : null;
}

export function isImage({ fileKey }: { fileKey: string }): boolean {
	const extension = getFileExtension({ fileKey });
	return extension ? IMAGE_EXTENSIONS.includes(extension.toLowerCase()) : false;
}

export function isPdf(file: string): boolean {
	return PDF_EXTENSIONS.includes(file.slice(-3));
}
