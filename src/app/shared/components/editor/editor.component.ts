import { TranslateService } from '@ngx-translate/core';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
// @ts-ignore
import * as ClassicEditor from '../../scripts/ckeditor.js';
import { ChangeEvent } from '@ckeditor/ckeditor5-angular';
import { EditorService } from '@shared/components/editor/editor.service';
import { A4_SIZE, PX_TO_CM } from '@shared/constants';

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
			options: [9, 11, 13, 'default', 17, 19, 21],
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
				'imageUpload',
				'pageBreak',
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
	};
	data = '';
	editor: ClassicEditor;

	constructor(private translateService: TranslateService, public editorService: EditorService) {}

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
		const elm = document.createElement(`div`);
		elm.className = 'separator-container';
		document.querySelector('.ck-editor')?.prepend(elm);
	}

	// emit change input event with the new content
	inputChanged({ editor }: ChangeEvent): void {
		this.changed.emit(editor?.getData());

		setTimeout(() => {
			this.editorService.formatBulletDirection();
		});

		this.generatePageBreaks();
	}

	generatePageBreaks(): void {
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
				// (document.querySelector('.editor-container') as HTMLElement ).style.minHeight = `${A4_SIZE.HEIGHT * i}cm`;
				// (document.querySelector('.ck-editor') as HTMLElement ).style.minHeight = `${A4_SIZE.HEIGHT * i + 20}cm`;
				// (document.querySelector('.ck-content') as HTMLElement ).style.minHeight = `${A4_SIZE.HEIGHT * i + 20}cm`;

				const sep = document.createElement(`div`);
				sep.className = 'separator-item';
				sep.style.marginTop = `${A4_SIZE.HEIGHT}cm`;
				console.log(i, A4_SIZE.HEIGHT * i);
				document.querySelector('.separator-container')?.appendChild(sep);
			}
		}
	}
}
