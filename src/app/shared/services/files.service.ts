import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { Observable, Subject } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { ToastService } from './toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SUPPRESS_ERRORS_FLAG, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { CRUD, DynamicExcelData, ExcelRowData } from '@shared/models/excel.model';
import * as Excel from 'exceljs';
import { ErrorResponse } from '@shared/models/errors.model';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { downloadFile, viewFile } from '@shared/utilities/download-file';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { CurrentUserService } from './current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class FilesService {
	constructor(
		private http: HttpClient,
		private toastService: ToastService,
		public translate: TranslateService,
		private modalService: NgbModal,
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private currentUserService: CurrentUserService,
	) {}

	getFile(fileKey: string, supressError = false): Observable<any> {
		const url = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey));
		return this.http
			.get(url, {
				params: { [SUPPRESS_ERRORS_FLAG]: supressError },
				responseType: 'blob',
			})
			.pipe(map((result: any) => result));
	}

	uploadFile(file: File, persist: boolean = false): Observable<{ file_key: string }> {
		const formData = new FormData();
		formData.append('file', file);
		formData.append('persist', persist + '');
		return this.http.post(apiPaths.files.upload, formData) as Observable<{ file_key: string }>;
	}

	uploadExcel(rows: any[], crudType: CRUD, apiPath: string): Observable<any> {
		if (crudType === 'PUT') {
			return this.http.put(apiPath, rows, {
				params: new HttpParams().append(SUPPRESS_ERRORS_FLAG, 'true'),
			});
		} else {
			return this.http.post(apiPath, rows, {
				params: new HttpParams().append(SUPPRESS_ERRORS_FLAG, 'true'),
			});
		}
	}

	validateExcelFile(object: DynamicExcelData): Observable<boolean> {
		const wb = new Excel.Workbook();
		const reader = new FileReader();
		const subject = new Subject<boolean>();
		reader.readAsArrayBuffer(object.file);
		reader.onload = () => {
			const buffer = reader.result as ArrayBuffer;
			if (buffer) {
				const rows: ExcelRowData[] = [];
				wb.xlsx.load(buffer).then(workbook => {
					const sheet = workbook.getWorksheet(object.workSheetName);
					let header: Excel.Row;
					sheet?.eachRow((row, index) => {
						if (index > 1) {
							rows.push(object.parseRow(row, header));
						} else {
							header = row;
						}
					});
					if (rows.length) {
						this.uploadExcel(rows, object.crudType, object.apiPath).subscribe(
							() => {
								this.toastService.show(this.translate.instant(object.successMessage), {
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								});
							},
							(error: any) => {
								this.showErrorsListPopup(error);
								subject.next(false);
							},
						);
					} else {
						this.toastService.show(this.translate.instant('technical_settings.at_least_one_row'), {
							classname: 'bg-danger text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
					}
				});
			}
		};
		return subject.asObservable();
	}

	showErrorsListPopup(errorResponse: ErrorResponse): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		const errorsMap = {};
		const errors = errorResponse.error?.errors || [errorResponse?.error?.error] || [];
		errors.forEach((error: any) => {
			let message = error?.msg || error || '';
			const numberMatch = message.match(/^\d+|\d+\b|\d+(?=\w)/g);
			const rowNumber = numberMatch ? +numberMatch[0] : 0;
			const regularExpression = new RegExp(`at row: ` + rowNumber.toString());
			if (rowNumber) {
				message = message.replace(regularExpression, '');
			}
			if (errorsMap[rowNumber]) {
				errorsMap[rowNumber] += `<span class="fs-14 font-weight-normal px-4 text-danger">${message}</span>`;
			} else {
				errorsMap[rowNumber] = `<div class="d-flex flex-column align-items-start mb-3">${this.translate.instant(
					'others.row',
				)} ${rowNumber}: <span class="fs-14 font-weight-normal px-4 text-danger">${message}</span>`;
			}
		});
		modal.componentInstance.body = `<div> ${Object.values(errorsMap).reduce((acc: string, errorMsg) => {
			return acc + errorMsg + '</div>';
		}, '')} </div>`;

		modal.componentInstance.header = this.translate.instant('others.validation_errors');
		modal.componentInstance.type = MODAL_TYPES.ERROR;
	}

	downloadCvFile(jobSeekerId: string, params: { [key: string]: string }): Observable<any> {
		return this.http.get(apiPaths.jobSeeker.downloadCVAi.replace('{jobSeekerId}', jobSeekerId), { params });
	}

	checkDownloadAiCVStatus(jobSeekerId: string): Observable<any> {
		return this.http.get(apiPaths.jobSeeker.checkDownloadAiCVStatus.replace('{jobSeekerId}', jobSeekerId));
	}

	openFile(fileKey: string): void {
		const token = this.currentUserService?.getUserData()?.token;
		if (token) {
			this.http.get(apiPaths.auth.verifyToken).subscribe({
				next: () => {
					viewFile({
						fileKey,
						route: this.activatedRoute,
						router: this.router,
						token: this.currentUserService?.getUserData()?.token,
					});
				},
			});
		} else {
			viewFile({ fileKey, route: this.activatedRoute, router: this.router });
		}
	}

	downloadFile({ fileKey, params = {}, fileName }: { fileKey: string; params?: Params; fileName?: string }): void {
		const publicActionToken = this.activatedRoute?.snapshot?.queryParams?.action;
		publicActionToken
			? (params.public_action_id = this.activatedRoute?.snapshot?.queryParams?.action)
			: (params.token = this.currentUserService?.getUserData()?.token);
		if (params.token) {
			this.http.get(apiPaths.auth.verifyToken).subscribe({
				next: () => {
					params.token = this.currentUserService?.getUserData()?.token;
					downloadFile(this.getFilePathWithParams({ fileKey, params }), fileName);
				},
			});
		} else {
			downloadFile(this.getFilePathWithParams({ fileKey, params }), fileName);
		}
	}

	getFilePathWithParams({ fileKey, params = {} }: { fileKey: string; params?: Params }): string {
		const queryParams = new URLSearchParams(params).toString();
		return `${apiPaths.files.getFile.replace('{file_key}', fileKey)}&${queryParams}`;
	}
}
