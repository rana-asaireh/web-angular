// file-url.pipe.ts
import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { FilesService } from '../files.service';

@Pipe({ name: 'fileUrl', pure: true })
export class FileUrlPipe implements PipeTransform {
	// memoize only the Observable per key (not the result)

	constructor(private filesService: FilesService, private sanitizer: DomSanitizer) {}

	transform(fileKey?: string | null): Observable<SafeUrl | null> {
		if (!fileKey) {
			return of(null);
		}

		return this.filesService.getFile(fileKey).pipe(
			map((blob: Blob) => {
				const objectURL = URL.createObjectURL(blob);
				return this.sanitizer.bypassSecurityTrustUrl(objectURL);
			}),
			catchError(() => of(null)),
		);
	}
}
