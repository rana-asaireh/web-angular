import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import * as Excel from 'exceljs';
import { CRUD, DynamicExcelData, ExcelRowData } from '@shared/models/excel.model';
import { FilesService } from '@shared/services/files.service';
import { DynamicPage } from '@shared/models/landing-page.model';

@Injectable({
	providedIn: 'root',
})
export class DynamicPageService {
	constructor(
		public translate: TranslateService,
		private http: HttpClient,
		private validateExcelFileService: FilesService,
	) {}

	getActiveLanding(): Observable<any> {
		return this.http.get(`${apiPaths.landing.getActiveLanding}`).pipe(
			map((result: any) => {
				return result.template;
			}),
		);
	}

	updateLandingPage({ template, name }: { template: string; name: string }): Observable<any> {
		return this.http.put(apiPaths.dynamicPages.getDynamicPage.replace('{name}', name), {
			template,
		});
	}

	getDynamicPages(): Observable<DynamicPage[]> {
		return this.http.get<DynamicPage[]>(`${apiPaths.landing.getActiveLanding}`);
	}

	getDynamicPage({ name }: { name: string }): Observable<DynamicPage> {
		return this.http.get<DynamicPage>(`${apiPaths.dynamicPages.getDynamicPage.replace('{name}', name)}`);
	}

	validateTranslationFile(file: File): Observable<boolean> {
		const dynamicExcelData: DynamicExcelData = {
			apiPath: apiPaths.admin.dictionary.uploadTranslationsData,
			crudType: CRUD.PUT,
			file,
			workSheetName: 'Landing_Page_Translations',
			successMessage: 'technical_settings.upload_file_complete',
			parseRow: (row: Excel.Row): ExcelRowData => {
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
