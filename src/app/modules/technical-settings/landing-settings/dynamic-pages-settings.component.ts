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
import { DYNAMIC_PAGES_TRANSLATIONS_KEYS } from '@shared/constants/general';

@Component({
	selector: 'hyr-landing-settings',
	templateUrl: './dynamic-pages-settings.component.html',
	styleUrls: ['./dynamic-pages-settings.component.scss'],
})
export class DynamicPagesSettingsComponent implements OnInit, AfterViewInit {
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
	DYNAMIC_PAGES_TRANSLATIONS_KEYS = DYNAMIC_PAGES_TRANSLATIONS_KEYS;

	constructor(
		private dynamicPageService: DynamicPageService,
		private translateService: TranslateService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.initForm();
		this.getDynamicPages({ isFirstLoad: true });
	}

	changeDynamicPageContent({ code, content }: DynamicPage): void {
		this.selectedPageContent = code;
		this.setEditorData({ content });
	}

	getCurrentDynamicPage(): DynamicPage | undefined {
		return this.dynamicPages.find(page => page.code === this.selectedPageContent);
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
		}
	}

	getDynamicPages({ isFirstLoad = false }: { isFirstLoad?: boolean }): void {
		this.dynamicPageService.getDynamicPages().subscribe(dynamicPages => {
			this.dynamicPages = dynamicPages;
			this.changeDynamicPageContent(
				isFirstLoad ? this.dynamicPages[0] : (this.getCurrentDynamicPage() as DynamicPage),
			);
		});
	}

	setEditorData({ content }: { content: string }): void {
		this.htmlEditorContent.session.setValue(content.replace(new RegExp('<script[\\d\\D]*?/script>', 'g'), ''));
		this.javascriptEditorContent.session.setValue(
			content.includes('<script>')
				? `<script>${content.split('<script>')?.pop()?.split('</script>')[0]}</script>`
				: '',
		);
	}

	formSubmitted(): void {
		this.dynamicPageService
			.updateLandingPage({
				code: this.selectedPageContent,
				content: this.htmlEditorContent.getValue() + this.javascriptEditorContent.getValue(),
			})
			.subscribe(() => {
				this.getDynamicPages({});
				this.toastService.show(
					this.translateService.instant('technical_settings.landing_page_updated_successfully'),
					{
						classname: 'bg-success text-light',
					},
				);
			});
	}
}
