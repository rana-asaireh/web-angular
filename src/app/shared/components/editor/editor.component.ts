import { TranslateService } from '@ngx-translate/core';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
// @ts-ignore
import * as ClassicEditor from '../../scripts/ckeditor.js';
import { EditorService } from '@shared/components/editor/editor.service';
import { CKEditor4 } from 'ckeditor4-angular/ckeditor';
import { FilesService } from '@shared/services/files.service.js';
import { apiPaths } from '@shared/api-paths.js';
import { A4_SIZE, PX_TO_CM } from '@shared/constants/general';

interface Window {
	CKEDITOR_TRANSLATIONS?: any;
}
declare var CKEDITOR: CKEditor4.Editor;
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
		allowedContent: true,
		removeButtons: 'Subscript,Superscript',
		autoGrow_minHeight: 250,
		autoGrow_maxHeight: 800,
		extraPlugins: ['pagebreak', 'bidi', 'font', 'justify', 'simpleImageUpload', 'autogrow'],
	};
	data = '';
	editor: ClassicEditor;

	constructor(
		private translateService: TranslateService,
		public editorService: EditorService,
		private filesService: FilesService,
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
	inputChanged({ editor }: CKEditor4.EventInfo): void {
		setTimeout(() => {
			this.changed.emit(editor?.getData());
			this.generatePageBreaks();
		});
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

	ckeditorLoaded(): void {
		CKEDITOR.plugins.add('simpleImageUpload', {
			init: (editor: any) => {
				const insertImageElement = (fileKey: string): void => {
					const imageElement = editor.document.createElement('img');
					imageElement.setAttribute(
						'src',
						apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey)),
					);
					editor.insertElement(imageElement);
				};
				const fileDialog = document.createElement('input');
				fileDialog.type = 'file';
				fileDialog.accept = 'image/*';
				fileDialog.multiple = true;
				fileDialog.onchange = () => {
					if (fileDialog.files?.length) {
						Array.from(fileDialog.files).forEach(file => {
							this.filesService
								.uploadFile(file, true)
								.subscribe((uploadResponse: { file_key: string }) => {
									insertImageElement(uploadResponse.file_key);
								});
						});
					}
				};
				editor.ui.addButton('SimpleImageUpload', {
					label: 'Upload Image',
					command: 'openDialog',
					toolbar: 'insert,0',
					icon: '/assets/svg/upload-cloud-line.svg',
				});
				editor.addCommand('openDialog', {
					exec: (): void => {
						fileDialog.click();
					},
				});
			},
		});
	}
}
