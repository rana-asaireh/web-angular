import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient, HttpParams } from '@angular/common/http';
import * as Excel from 'exceljs';
import { LandingPageTranslation } from '@shared/models/landing-page.model';
import { SUPPRESS_ERRORS_FLAG } from '@shared/constants/general';
import { CRUD, DynamicExcelData } from '@shared/models/excel.model';
import { ValidateExcelFileService } from '@shared/services/Excel/validate-excel-file.service';

@Injectable({
	providedIn: 'root',
})
export class LandingService {
	constructor(
		public translate: TranslateService,
		private http: HttpClient,
		private validateExcelFileService: ValidateExcelFileService,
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

	uploadTranslationData(rows: LandingPageTranslation[]): Observable<any> {
		return this.http.put(`${apiPaths.admin.dictionary.uploadTranslationsData}`, rows, {
			params: new HttpParams().append(SUPPRESS_ERRORS_FLAG, 'true'),
		});
	}

	validateTranslationFile(file: File): Observable<boolean> {
		const dynamicExcelData: DynamicExcelData = {
			apiPath: apiPaths.admin.dictionary.uploadTranslationsData,
			crudType: CRUD.PUT,
			file,
			workSheetName: 'Landing_Page_Translations',
			successMessage: 'technical_settings.upload_file_complete',
			parseRow: (row: Excel.Row): LandingPageTranslation => {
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
			},
		};
		return this.validateExcelFileService.validateExcelFile(dynamicExcelData);
	}
}
