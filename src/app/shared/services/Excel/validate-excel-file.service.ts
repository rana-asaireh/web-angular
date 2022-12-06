import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import * as Excel from 'exceljs';
import { ToastService } from '../toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { SUPPRESS_ERRORS_FLAG, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ErrorResponse } from '@shared/models/errors.model';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { CRUD, DynamicExcelData } from '@shared/models/excel.model';

@Injectable({
	providedIn: 'root',
})
export class ValidateExcelFileService {
	constructor(
		private toastService: ToastService,
		public translate: TranslateService,
		private http: HttpClient,
		private modalService: NgbModal,
	) {}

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
				const rows: any[] = [];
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
					'row',
				)} ${rowNumber}: <span class="fs-14 font-weight-normal px-4 text-danger">${message}</span>`;
			}
		});
		modal.componentInstance.body = `<div> ${Object.values(errorsMap).reduce((acc: string, errorMsg) => {
			return acc + errorMsg + '</div>';
		}, '')} </div>`;

		modal.componentInstance.header = this.translate.instant('others.validation_errors');
		modal.componentInstance.type = MODAL_TYPES.ERROR;
	}
}
