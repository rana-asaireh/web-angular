import { TranslateService } from '@ngx-translate/core';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
// @ts-ignore
import * as ClassicEditor from '../../scripts/ckeditor.js';
import { ChangeEvent } from '@ckeditor/ckeditor5-angular';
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
			options: ['left', 'right', 'center', 'justify'],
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

	constructor(private translateService: TranslateService) {}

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

	formatBulletDirection(): void {
		const ckContentBullets = (document
			.getElementsByClassName('ck-content')[0]
			.getElementsByTagName('ul') as unknown) as HTMLElement;
		for (const ckContentBulletsKey in ckContentBullets) {
			if (ckContentBullets.hasOwnProperty(ckContentBulletsKey)) {
				if (ckContentBullets[ckContentBulletsKey].getElementsByTagName('li')[0].style.textAlign === 'right') {
					ckContentBullets[ckContentBulletsKey].style.direction = 'rtl';
				} else {
					ckContentBullets[ckContentBulletsKey].style.direction = 'ltr';
				}
			}
		}
	}

	onReady(editor: ClassicEditor): void {
		this.editor = editor;
	}

	// emit change input event with the new content
	inputChanged({ editor }: ChangeEvent): void {
		this.changed.emit(editor?.getData());
		this.formatBulletDirection();
	}
}
