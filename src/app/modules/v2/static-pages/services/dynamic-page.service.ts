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
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DynamicViewerModalComponent } from '@modules/landing-page/components/dynamic-viewer-modal/dynamic-viewer-modal.component';

@Injectable({
	providedIn: 'root',
})
export class DynamicPageService {
	constructor(
		public translate: TranslateService,
		private http: HttpClient,
		private validateExcelFileService: FilesService,
		private modalService: NgbModal,
	) {}

	getActiveLanding(): Observable<string> {
		return this.http.get<DynamicPage>(`${apiPaths.landing.getActiveLanding}`).pipe(
			map((result: DynamicPage) => {
				return result.content;
			}),
		);
	}

	updateLandingPage(body: { content: string; code: string }): Observable<any> {
		return this.http.put(apiPaths.dynamicPages.updateDynamicPage, body);
	}

	getDynamicPages(): Observable<DynamicPage[]> {
		return this.http.get<DynamicPage[]>(`${apiPaths.dynamicPages.getDynamicPages}`);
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

	openGeneralProvisionModal({ Html, submit }: { Html: string; submit: () => void }): void {
		const modalReference = this.modalService.open(DynamicViewerModalComponent, { size: 'lg' });
		modalReference.componentInstance.modalSchema = {
			title: this.translate.instant('technical_settings.terms_and_conditions'),
			closeLabel: 'others.decline',
			submitLabel: 'others.accept',
			scrollable: true,
			isSubmitButtonShown: true,
		};
		modalReference.componentInstance.Html = Html;
		modalReference.result
			.then(() => {
				submit();
			})
			.catch(() => {});
	}
}
