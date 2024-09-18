import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DynamicPageService } from '../../public-pages/services/dynamic-page.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import * as ace from 'ace-builds';
import { Ace } from 'ace-builds';
import Editor = Ace.Editor;
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { EXCEL_EXTENSIONS } from '@shared/constants/inputs';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.prod';
import { DynamicPage } from '@shared/models/landing-page.model';

@Component({
	selector: 'hyr-landing-settings',
	templateUrl: './landing-settings.component.html',
	styleUrls: ['./landing-settings.component.scss'],
})
export class LandingSettingsComponent implements OnInit, AfterViewInit {
	@ViewChild('htmlEditor') private htmlEditor!: ElementRef<HTMLElement>;
	@ViewChild('javascriptEditor') private javascriptEditor!: ElementRef<HTMLElement>;
	formGroup: FormGroup = new FormGroup({});
	htmlEditorContent!: Editor;
	javascriptEditorContent!: Editor;
	isHtmlCollapsed = false;
	isStyleCollapsed = false;
	isJavascriptCollapsed = false;
	bulkTranslations!: FileUpload;
	selectedPageContent = 'landing-page';
	dynamicPages: DynamicPage[] = [];
	isLoading = false;

	constructor(
		private dynamicPageService: DynamicPageService,
		private translateService: TranslateService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.initForm();
	}

	changeDynamicPageContent(pageName: string): void {
		this.selectedPageContent = pageName;
		const currentPage = this.dynamicPages.find(page => page.name === pageName);
		if (currentPage) {
		}
	}

	initForm(): void {
		this.bulkTranslations = new FileUpload({
			key: 'bulkTranslations',
			label: 'technical_settings.import_translation_file',
			config: {
				accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel',
				extensions: EXCEL_EXTENSIONS,
				hideTopLabel: true,
				asButton: true,
				showPreviewContainer: false,
				fileUploadType: 'as-button',
				blockOn: 'sm',
				block: true,
				fileUploadBtnIcon: 'ri-file-upload-fill',
				customValidator: (file: File): Observable<boolean> => {
					return this.dynamicPageService.validateTranslationFile(file);
				},
			},
		});
	}

	ngAfterViewInit(): void {
		if (this.htmlEditor && this.javascriptEditor) {
			ace.config.set('fontSize', '14px');
			ace.config.set(
				'basePath',
				environment.onPrem
					? `${environment.apiPath}/files?fileKey=ace-build`
					: 'https://unpkg.com/ace-builds@1.4.12/src-noconflict',
			);

			this.htmlEditorContent = ace.edit(this.htmlEditor.nativeElement);
			this.javascriptEditorContent = ace.edit(this.javascriptEditor.nativeElement);

			[this.htmlEditorContent, this.javascriptEditorContent].forEach((editor: Editor) => {
				editor.setTheme('ace/theme/twilight');
				editor.session.setMode('ace/mode/html');
			});

			this.dynamicPageService.getActiveLanding().subscribe((data: any) => {
				// fetch code and fill style , html , javascript in their editors
				this.setEditorData(data);
			});
		}
	}

	setEditorData({ template }: { template: string }): void {
		this.javascriptEditorContent.session.setValue(
			template.includes('<script>')
				? `<script>${template.split('<script>')?.pop()?.split('</script>')[0]}</script>`
				: '<script></script>',
		);
	}

	formSubmitted(): void {
		this.dynamicPageService
			.updateLandingPage({
				name: this.selectedPageContent,
				template: this.htmlEditorContent.getValue() + this.javascriptEditorContent.getValue(),
			})
			.subscribe(() => {
				this.toastService.show(
					this.translateService.instant('technical_settings.landing_page_updated_successfully'),
					{
						classname: 'bg-success text-light',
					},
				);
			});
	}
}
