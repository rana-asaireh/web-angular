import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { JobTemplate, BulkJobTemplateObject } from '@shared/models/job-template.model';
import { Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';
import * as Excel from 'exceljs';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { BULK_UPLOAD_SHEET_NAME, SUPPRESS_ERRORS_FLAG, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent, MODAL_TYPES } from '@shared/components/modal/modal.component';
import { ErrorResponse } from '@shared/models/errors.model';

@Injectable({
	providedIn: 'root',
})
export class JobTemplateService {
	constructor(
		private http: HttpClient,
		private toastService: ToastService,
		private translateService: TranslateService,
		private modalService: NgbModal,
	) {}

	// get all list
	get(filter = {}): Observable<any> {
		return this.http.get(`${apiPaths.admin.jobTemplates.get}`, { params: filter });
	}

	// get template
	getTemplate(id = ''): Observable<JobTemplate> {
		return this.http.get(`${apiPaths.admin.jobTemplates.get}/${id}`) as Observable<JobTemplate>;
	}

	// submit template
	create(params = {}): Observable<any> {
		return this.http.post(`${apiPaths.admin.jobTemplates.create}`, params);
	}

	// submit template
	update(id = '', params = {}): Observable<any> {
		return this.http.put(`${apiPaths.admin.jobTemplates.update}`.replace('{id}', id), params);
	}

	// remove template
	delete(id: string = '', restore = false): Observable<any> {
		return this.http.delete(`${apiPaths.admin.jobTemplates.delete}?_restore=${restore}`.replace('{id}', id));
	}

	// get suggested job code
	getSuggestedJobCode(): Observable<any> {
		return this.http.get(`${apiPaths.admin.jobTemplates.getSuggested}`);
	}

	getBulkJobTemplate(): Observable<any> {
		const headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
		return this.http
			.get(apiPaths.admin.jobTemplates.bulkDownloadJobTemplate, { headers, responseType: 'blob' })
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	validateJobTemplateFile(file: File): Observable<boolean> {
		const wb = new Excel.Workbook();
		const reader = new FileReader();
		const subject = new Subject<boolean>();
		reader.readAsArrayBuffer(file);
		reader.onload = () => {
			const buffer = reader.result;
			if (buffer) {
				const rows: BulkJobTemplateObject[] = [];
				wb.xlsx.load(buffer as any).then(workbook => {
					const sheet = workbook.getWorksheet(BULK_UPLOAD_SHEET_NAME);
					sheet?.eachRow((row, index) => {
						if (index > 1) {
							rows.push(this.parseRow(row));
						}
					});
					if (rows.length) {
						this.validateBulkCvs(rows).subscribe(
							() => {
								subject.next(false);
								this.toastService.show(
									this.translateService.instant(
										'agency.bulk_upload_completed_successfully_check_your_email_for_detailed_report',
									),
									{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
								);
							},
							(error: any) => {
								this.showErrorsListPopup(error);
								subject.next(false);
							},
						);
					}
				});
			}
		};
		return subject.asObservable();
	}

	parseRow(row: Excel.Row): BulkJobTemplateObject {
		return {
			title: row.getCell(1).text || undefined,
			functional_area: row.getCell(2).text || undefined,
			sector: row.getCell(3).text || undefined,
			minimum_education: row.getCell(4).text || undefined,
			language: (row.getCell(5).text ? row.getCell(5).text.split(',') : undefined) || undefined,
			skill: (row.getCell(6).text ? row.getCell(6).text.split(',') : undefined) || undefined,
			years_of_experience_from: row.getCell(7).text || undefined,
			years_of_experience_to: row.getCell(8).text || undefined,
			org_structure: row.getCell(9).text || undefined,
			org_structure_units: (row.getCell(10).text ? row.getCell(10).text.split(',') : undefined) || undefined,
			salary_scale_units: (row.getCell(11).text ? row.getCell(11).text.split(',') : undefined) || undefined,
			job_requirements: row.getCell(12).text || undefined,
			job_description: row.getCell(13).text || undefined,
			job_code: row.getCell(14).text || undefined,
			job_title: row.getCell(15).text || undefined,
		};
	}

	showErrorsListPopup(errorResponse: ErrorResponse): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		const errorsMap = {};
		errorResponse.error?.errors?.forEach(error => {
			const numberMatch = error.msg.match(/^\d+|\d+\b|\d+(?=\w)/g);
			const rowNumber = numberMatch ? +numberMatch[0] : 0;
			const regularExpression = new RegExp(`at row: ` + rowNumber.toString());
			if (errorsMap[rowNumber]) {
				errorsMap[rowNumber] += `<span class="fs-14 font-weight-normal px-4 text-danger">${error.msg.replace(
					regularExpression,
					'',
				)}</span>`;
			} else {
				errorsMap[
					rowNumber
				] = `<div class="d-flex flex-column align-items-start mb-3">${this.translateService.instant(
					'row',
				)} ${rowNumber}: <span class="fs-14 font-weight-normal px-4 text-danger">${error.msg.replace(
					regularExpression,
					'',
				)}</span>`;
			}
		});
		modal.componentInstance.body = `<div> ${Object.values(errorsMap).reduce((acc: string, errorMsg) => {
			return acc + errorMsg + '</div>';
		}, '')} </div>`;

		modal.componentInstance.header = this.translateService.instant('others.validation_errors');
		modal.componentInstance.type = MODAL_TYPES.ERROR;
	}

	validateBulkCvs(cvs: any): Observable<any> {
		return this.http.post(apiPaths.admin.jobTemplates.bulkUploadJobTemplate, cvs, {
			params: new HttpParams().append(SUPPRESS_ERRORS_FLAG, 'true'),
		});
	}
}
