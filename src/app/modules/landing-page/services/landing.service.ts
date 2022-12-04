import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, Subject } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient, HttpParams } from '@angular/common/http';
import * as Excel from 'exceljs';
import { TranslationExcel } from '@shared/models/landing-page.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { JobTemplateService } from '../../admin/job-templates/services/job-template.service';
import { SUPPRESS_ERRORS_FLAG, TOAST_DEFAULT_DELAY } from '@shared/constants/general';

@Injectable({
	providedIn: 'root',
})
export class LandingService {
	constructor(
		public translate: TranslateService,
		private http: HttpClient,
		private toastService: ToastService,
		private jobTemplateService: JobTemplateService,
	) {}

	getActiveLanding(): Observable<any> {
		return this.http.get(`${apiPaths.landing.getActiveLanding}`).pipe(
			map((result: any) => {
				return result.template;
			}),
		);
	}

	updateLandingPage(template: string): Observable<any> {
		return this.http.put(apiPaths.landing.update, {
			template,
		});
	}

	uploadTranslationData(rows: TranslationExcel[]): Observable<any> {
		return this.http.put(`${apiPaths.admin.dictionary.uploadTranslationsData}`, rows, {
			params: new HttpParams().append(SUPPRESS_ERRORS_FLAG, 'true'),
		});
	}

	validateTranslationFile(file: File): Observable<boolean> {
		const wb = new Excel.Workbook();
		const reader = new FileReader();
		const subject = new Subject<boolean>();
		reader.readAsArrayBuffer(file);
		reader.onload = () => {
			const buffer = reader.result as ArrayBuffer;
			if (buffer) {
				const rows: TranslationExcel[] = [];
				wb.xlsx.load(buffer).then(workbook => {
					const sheet = workbook.getWorksheet('Landing_Page_Translations');
					sheet?.eachRow((row, index) => {
						if (index > 1) {
							rows.push(this.parseRow(row));
						}
					});
					if (rows.length) {
						this.uploadTranslationData(rows).subscribe(
							() => {
								this.toastService.show(
									this.translate.instant('technical_settings.upload_file_complete'),
									{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
								);
							},
							(error: any) => {
								this.jobTemplateService.showErrorsListPopup(error);
								subject.next(false);
							},
						);
					} else {
						this.toastService.show(this.translate.instant('technical_settings.at_least_one_key'), {
							classname: 'bg-danger text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
					}
				});
			}
		};
		return subject.asObservable();
	}
	parseRow(row: Excel.Row): TranslationExcel {
		const values: string[] = [];
		row.eachCell({ includeEmpty: true }, (cell: Excel.Cell) => {
			if (cell.value === 'TRUE' || cell.value === 'FALSE') {
				cell.value = cell.value === 'TRUE';
			}
			values.push(cell?.value?.toString() || '');
		});

		const [key, EN, AR] = values;
		return {
			key,
			ar: AR,
			en: EN,
		};
	}
}
