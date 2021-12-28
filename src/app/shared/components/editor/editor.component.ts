import { TranslateService } from '@ngx-translate/core';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
// @ts-ignore
import * as ClassicEditor from '../../scripts/ckeditor.js';
import { ChangeEvent } from '@ckeditor/ckeditor5-angular';
import { EditorService } from '@shared/components/editor/editor.service';
import { A4_SIZE, PX_TO_CM } from '@shared/constants';
import { CKCustomUploadAdapter } from './custom-upload-adapter.service.js';
import { HttpClient } from '@angular/common/http';

interface Window {
	CKEDITOR_TRANSLATIONS?: any;
}
@Component({
	selector: 'hyr-editor',
	templateUrl: './editor.component.html',
	styleUrls: ['./editor.component.scss'],
})
export class EditorComponent implements OnInit, OnChanges {
	public Editor = ClassicEditor;
	@Output() changed = new EventEmitter<any>();
	@Input() editorData = '';
	@Input() isDisabled = false;
	@Input() editorConfig = {
		language: {
			textPartLanguage: [
				{
					title: this.translateService.instant('others.editor_rtl'),
					languageCode: 'ar',
				},
				{
					title: this.translateService.instant('others.editor_ltr'),
					languageCode: 'en',
				},
			],
		},
		fontSize: {
			options: [5, 6, 7, 7.5, 8, 9, 10, 11, 12, 13, 14, 15, 16],
		},
		toolbar: {
			items: [
				'textPartLanguage',
				'fontSize',
				'bold',
				'italic',
				'underline',
				'bulletedList',
				'insertTable',
				'alignment',
				'sourceEditing',
				'insertImage',
			],
		},
		table: {
			contentToolbar: [
				'tableColumn',
				'tableRow',
				'mergeTableCells',
				'tableCellProperties',
				'tableWidth',
				'tableProperties',
				'insertTableColumnLeft',
				'insertTableColumnRight',
			],
		},
		alignment: {
			options: ['left', 'right', 'center'],
		},
		image: {
			resizeUnit: 'px',
			// Configure the available styles.
			styles: ['alignLeft', 'alignCenter', 'alignRight'],
			// Configure the available image resize options.
			resizeOptions: [
				{
					name: 'resizeImage:original',
					label: 'Original',
					value: null,
				},
				{
					name: 'resizeImage:50',
					label: '100px',
					value: '100',
				},
				{
					name: 'resizeImage:75',
					label: '200px',
					value: '200',
				},
			],
			// buttons as well as the resize buttons.
			toolbar: [
				'imageStyle:alignLeft',
				'imageStyle:alignCenter',
				'imageStyle:alignRight',
				'|',
				'resizeImage',
				'|',
				'imageTextAlternative',
			],
		},
		extraPlugins: [this.createCustomUploadAdapterPlugin(this.httpClient)],
	};
	data = '';
	editor: ClassicEditor;

	constructor(
		private translateService: TranslateService,
		public editorService: EditorService,
		private httpClient: HttpClient,
	) {}

	ngOnInit(): void {
		const context = window as Window;
		if (context?.CKEDITOR_TRANSLATIONS?.en?.dictionary) {
			context.CKEDITOR_TRANSLATIONS.en.dictionary = {
				...context.CKEDITOR_TRANSLATIONS.en.dictionary,
				'Remove language': this.translateService.instant('others.editor_reset_direction'),
				'Choose language': this.translateService.instant('others.editor_direction'),
			};
		}
	}

	ngOnChanges(): void {}

	onReady(editor: ClassicEditor): void {
		this.editor = editor;
		// TODO:: make the separator for all instances in the page
		const elm = document.createElement(`div`);
		elm.className = 'separator-container';
		document.querySelector('.ck-editor')?.prepend(elm);
	}

	// emit change input event with the new content
	inputChanged({ editor }: ChangeEvent): void {
		if (editor?.getData()) {
			setTimeout(() => {
				this.changed.emit(editor?.getData());

				setTimeout(() => {
					this.editorService.formatBulletDirection();
				});

				this.generatePageBreaks();
			});
		}
	}

	generatePageBreaks(): void {
		// TODO:: make the editor page break for all instances in the page
		const ckContent: HTMLElement | null = document.querySelector('.ck-content')
			? document.querySelector('.ck-content')
			: null;
		const separatorContainer = document.querySelector('.separator-container');
		if (ckContent) {
			if (separatorContainer) {
				separatorContainer.innerHTML = '';
			}

			// calculate how many page breaks
			let breaks = 0;
			breaks = Math.floor((ckContent?.offsetHeight * PX_TO_CM) / A4_SIZE.HEIGHT);

			// add breaks at end of a4 page
			for (let i = 1; i <= breaks; i++) {
				const sep = document.createElement(`div`);
				sep.className = 'separator-item';
				sep.style.marginTop = `${A4_SIZE.HEIGHT}cm`;
				document.querySelector('.separator-container')?.appendChild(sep);
			}
		}
	}

	createCustomUploadAdapterPlugin(httpClient: HttpClient): (editor: any) => void {
		return function CustomUploadAdapterPlugin(editor: any): void {
			editor.plugins.get('FileRepository').createUploadAdapter = (loader: any) => {
				// Configure the URL to the upload script in your back-end here!
				return new CKCustomUploadAdapter(loader, httpClient);
			};
		};
	}
}
