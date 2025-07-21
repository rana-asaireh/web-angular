import { HttpRequest, HttpClient, HttpEventType } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { Observable, of, Subject } from 'rxjs';
import { FilePickerAdapter, UploadStatus } from 'ngx-awesome-uploader';
import { apiPaths } from '@shared/api-paths';
import { FilePreviewModel } from '@shared/models/FilePreview.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { RecaptchaService } from 'src/app/modules/auth/recaptcha.service';

export class FileUploadAdapter extends FilePickerAdapter {
	uploadProgress = 0;
	public persist = false;
	public publicActionId = '';
	public isUploadedFilePublic = false;
	isProfilePicture = false;
	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private recaptchaService: RecaptchaService,
	) {
		super();
	}

	public uploadFile(fileItem: FilePreviewModel): any {
		if (!fileItem.skipUpload) {
			const form = new FormData();
			if (!(fileItem.file instanceof File)) {
				fileItem.file = this.blobToFile(fileItem.file, fileItem.fileName) as File;
			}
			form.append('file', fileItem.file);
			form.append('persist', String(this.persist));

			if (this.currentUserService.isCurrentUserLoggedIn()) {
				return this.sendRequest({
					form,
					action: this.publicActionId,
					isUploadedFilePublic: this.isUploadedFilePublic,
					isProfilePicture: this.isProfilePicture,
				});
			} else {
				return new Observable(subscribe => {
					this.recaptchaService
						.executeRecaptcha({ action: 'UPLOAD_FILE' })
						.then(({ token }) => {
							form.append('token', token);
							this.sendRequest({
								form,
								action: this.publicActionId,
								isUploadedFilePublic: this.isUploadedFilePublic,
								isProfilePicture: this.isProfilePicture,
							}).subscribe(
								response => {
									subscribe.next(response);
								},
								error => {
									subscribe.error(error);
								},
							);
						})
						.catch((err: any) => {
							subscribe.error(err);
						});
				});
			}
		} else {
			const subject = new Subject<any>();
			subject.next(null);
			return subject;
		}
	}

	sendRequest({
		form,
		action,
		isUploadedFilePublic,
		isProfilePicture,
	}: {
		form: FormData;
		action?: string;
		isUploadedFilePublic?: boolean;
		isProfilePicture?: boolean;
	}): Observable<{ status: UploadStatus }> {
		let api = apiPaths.files.upload;
		const queryParams = new URLSearchParams();

		if (isUploadedFilePublic) {
			queryParams.append('public', 'true');
		}
		if (isProfilePicture) {
			queryParams.append('profile_picture', 'true');
		}
		if (action) {
			queryParams.append('action', action);
		}
		api += `?${queryParams.toString()}`;
		const req = new HttpRequest('POST', api, form, { reportProgress: true });
		return this.http.request(req).pipe(
			map((res: any): any => {
				if (res?.type === HttpEventType.Response) {
					const responseFromBackend = res.body;
					this.uploadProgress = 100;
					return {
						body: responseFromBackend,
						status: UploadStatus.UPLOADED,
					};
				} else if (res.type === HttpEventType.UploadProgress) {
					this.uploadProgress = +Math.round((100 * res.loaded) / res.total);
					// the file get uploaded to backend but the api will not resolve until it get uploaded to aws, so we have to wait even if the file uploaded 100%, to do so, we have to make it 90% until the api resolve totally
					this.uploadProgress = this.uploadProgress > 90 ? 90 : this.uploadProgress;
					return {
						status: UploadStatus.IN_PROGRESS,
						progress: this.uploadProgress,
					};
				}
			}),
			catchError(er => {
				return of({ status: UploadStatus.ERROR, body: er });
			}),
		);
	}

	public removeFile(): Observable<any> {
		const id = 50;
		const removeApi = '';
		return this.http.post(removeApi, { id });
	}

	public blobToFile = (blob: Blob, fileName: string): File => {
		const b: any = blob;
		//A Blob() is almost a File() - it's just missing the two properties below which we will add
		b.lastModifiedDate = new Date();
		b.name = fileName;

		//Cast to a File() type
		return new File([blob], fileName, { type: blob.type });
	};
}
