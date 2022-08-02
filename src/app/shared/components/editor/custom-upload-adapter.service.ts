import { HttpClient, HttpEvent, HttpEventType, HttpRequest } from '@angular/common/http';
import { apiPaths } from '@shared/api-paths';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

export class CKCustomUploadAdapter {
	loader: any;
	httpClient: HttpClient;
	request!: Observable<HttpEvent<unknown>>;
	constructor(loader: any, httpClient: HttpClient) {
		// The file loader instance to use during the upload.
		this.loader = loader;
		this.httpClient = httpClient;
	}

	// Starts the upload process.
	upload(): any {
		return this.loader.file.then(
			(file: any) =>
				new Promise((resolve, reject) => {
					const form = new FormData();
					form.append('file', file);
					form.append('persist', String(true));
					const api = apiPaths.files.upload;
					const req = new HttpRequest('POST', api, form, { reportProgress: true });
					this.request = this.httpClient.request(req);
					this.request.subscribe(
						(res: any): any => {
							if (res?.type === HttpEventType.Response) {
								resolve({
									default: apiPaths.files.getFile.replace(
										'{file_key}',
										encodeURIComponent(res.body.file_key),
									),
								});
							} else if (res.type === HttpEventType.UploadProgress) {
								this.loader.uploadTotal = res.total;
								this.loader.uploaded = res.loaded;
							}
						},
						catchError(er => {
							reject(er);
							return of({ body: er });
						}),
					);
				}),
		);
	}

	// Aborts the upload process.
	abort(): void {
		// TODO: implementing aborting
	}
}
