import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { JobTemplate, BulkJobTemplateObject } from '@shared/models/job-template.model';
import { Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';
import * as Excel from 'exceljs';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ErrorResponse } from '@shared/models/errors.model';
import { BULK_UPLOAD_SHEET_NAME, SUPPRESS_ERRORS_FLAG } from '@shared/constants/general';
import { JobPostImportService } from '../../man-power-plan/job-posts-list/job-post-import/job-post-import.service';
import { generateTranslationsFromImports } from '@shared/utilities/generate-translations-from-imports';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Injectable({
	providedIn: 'root',
})
export class JobTemplateService {
	websiteSettings!: WebsiteSettings;

	constructor(
		private http: HttpClient,
		private toastService: ToastService,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private jobPostImportService: JobPostImportService,
		private websiteSettingsService: WebsiteSettingsService,
	) {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
	}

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

	getBulkJobTemplate(params: {}): Observable<any> {
		return this.http.get(apiPaths.admin.jobTemplates.bulkDownloadJobTemplate, { params }).pipe(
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
					if (!sheet) {
						this.toastService.showToastMessage({
							message: this.translateService.instant('settings.job_templates.invalid_file'),
							isWarning: true,
						});
						subject.next(false);
					}
					let header: Excel.Row;
					sheet?.eachRow((row, index) => {
						if (index > 1) {
							rows.push(this.parseRow(row, header));
						} else {
							header = row;
						}
					});
					if (rows.length) {
						this.validateBulkCvs(rows).subscribe(
							() => {
								this.toastService.showToastMessage({
									message: this.translateService.instant(
										'agency.bulk_upload_completed_successfully_check_your_email_for_detailed_report',
									),
								});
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

	parseRow(row: Excel.Row, header?: Excel.Row): BulkJobTemplateObject {
		const values: string[] = [];
		row.eachCell({ includeEmpty: true }, (cell: Excel.Cell) => {
			if (cell.value === 'TRUE' || cell.value === 'FALSE') {
				cell.value = cell.value === 'TRUE';
			}
			values.push(cell?.value?.toString() || '');
		});
		const headers: string[] = (header?.values as string[]) || [];
		const orgStructureColIndex = headers.findIndex(col =>
			['Org Structure  / optional', 'الهياكل التنظيمية / اختياري']?.includes(col),
		);
		const salaryScaleColIndex = headers.findIndex(col =>
			[
				'Salary Scale Units (comma separated) / optional',
				'تفاصيل وحدات جداول الرواتب (تجزئة بالفاصلة)/ اختياري',
			]?.includes(col),
		);
		const orgStructColsCount = salaryScaleColIndex - orgStructureColIndex - 1;
		// remove units hearders
		headers.splice(orgStructureColIndex, orgStructColsCount > 0 ? orgStructColsCount : 0);
		// get units values
		const orgStructureUnitsData = values.splice(
			orgStructureColIndex,
			orgStructColsCount > 0 ? orgStructColsCount : 0,
		);
		const {
			orgStructureUnits,
			approversOrgStructureUnits,
			hiringManagersOrgStructureUnits,
			businessPartnersOrgStructureUnits,
		} = this.jobPostImportService.fillUnitsData(orgStructureUnitsData);
		const [
			title,
			functionalArea,
			sector,
			minimumEducation,
			languages,
			skills,
			yearsOfExperienceFrom,
			yearsOfExperienceTo,
			orgStructure,

			salaryScaleUnits,
			jobCode,
			jobTitle,
			jobRequirements,
			jobDescription,
		] = values;

		return {
			title,
			sector: sector || undefined,
			languages: languages
				? languages
						.split(',')
						.map(item => item.trim())
						.filter(item => item)
				: undefined,
			skills: skills ? skills.split(',').map(item => item.trim()) : undefined,
			salary_scale_units: salaryScaleUnits
				? salaryScaleUnits
						.split(',')
						.map(item => item.trim())
						.filter(item => item)
				: undefined,

			functional_area: functionalArea || undefined,
			minimum_education: minimumEducation || undefined,
			years_of_experience_from: yearsOfExperienceFrom || undefined,
			years_of_experience_to: yearsOfExperienceTo || undefined,
			org_structure: orgStructure || undefined,
			org_structure_units: orgStructureUnits.length ? orgStructureUnits : undefined,
			approvers: approversOrgStructureUnits || undefined,
			hiring_managers: hiringManagersOrgStructureUnits || undefined,
			job_requirements: jobRequirements || undefined,
			job_description: jobDescription || undefined,
			job_code: jobCode,
			job_title: jobTitle,
			translations: generateTranslationsFromImports({ headers, values }),
			business_partners:
				this.websiteSettings?.enable_business_partner && businessPartnersOrgStructureUnits.length
					? businessPartnersOrgStructureUnits
					: undefined,
		};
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
				errorsMap[rowNumber] += `<span class="fs-14 font-weight-normal text-danger">${message}</span>`;
			} else {
				errorsMap[rowNumber] = `<div class="d-flex flex-column align-items-center mt-2">
				 <span class="mb-2 text-capitalize"> ${this.translateService.instant('others.row')} ${rowNumber}</span>
				 <span class="fs-14 font-weight-normal  text-danger">${message}</span>`;
			}
		});
		modal.componentInstance.body = `<div class='d-flex flex-column'>
			<i class="ri-error-warning-fill text-danger align-self-center fs-25"></i>
            ${Object.values(errorsMap).reduce((acc: string, errorMsg) => {
				return acc + errorMsg + '</div>';
			}, '')} </div>`;

		modal.componentInstance.header = this.translateService.instant('others.validation_errors');
		modal.componentInstance.isSubmitButtonShown = false;
	}

	validateBulkCvs(cvs: any): Observable<any> {
		return this.http.post(apiPaths.admin.jobTemplates.bulkUploadJobTemplate, cvs, {
			params: new HttpParams().append(SUPPRESS_ERRORS_FLAG, 'true'),
		});
	}
}
