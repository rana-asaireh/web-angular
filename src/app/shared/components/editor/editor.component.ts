import { TranslateService } from '@ngx-translate/core';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { EditorService } from '@shared/components/editor/editor.service';
import { CKEditor4 } from 'ckeditor4-angular/ckeditor';
import { FilesService } from '@shared/services/files.service';
import { apiPaths } from '@shared/api-paths';
import { A4_SIZE, DEBOUNCE_TIME, PX_TO_CM } from '@shared/constants/general';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

interface Window {
	CKEDITOR_TRANSLATIONS?: any;
}
declare let CKEDITOR: CKEditor4.Editor;
@Component({
	selector: 'hyr-editor',
	templateUrl: './editor.component.html',
	styleUrls: ['./editor.component.scss'],
})
export class EditorComponent implements OnInit, OnChanges {
	@Output() changed = new EventEmitter<any>();
	@Input() editorData = '';
	@Input() isDisabled = false;
	@Input() editorConfig: CKEditor4.Config = {
		allowedContent: true,
		removeButtons: 'Subscript,Superscript',
		autoGrow_minHeight: 250,
		autoGrow_maxHeight: 800,
		extraPlugins: ['pagebreak', 'bidi', 'font', 'justify', 'simpleImageUpload', 'autogrow'],
	};
	@Input() withBorder = true;
	@Input() withBottom = true;

	inputChange: Subject<any> = new Subject<any>();
	data = '';
	lastScrollPosition = 0;
	constructor(
		private translateService: TranslateService,
		public editorService: EditorService,
		private filesService: FilesService,
	) {}

	ngOnInit(): void {
		// To hide Security Issue Message that appears in CKEditor UI
		this.editorConfig.versionCheck = false;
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

	onReady(event: any): void {
		const editor = event.editor;
		editor.on('key', () => {
			this.lastScrollPosition = editor.document.getBody().$.parentElement.scrollTop;
		});
		editor.on('change', () => {
			if (this.lastScrollPosition) {
				editor.document.getBody().$.parentElement.scrollTop = this.lastScrollPosition;
			}
		});
		// TODO:: make the separator for all instances in the page
		const elm = document.createElement(`div`);
		elm.className = 'separator-container';
		document.querySelector('.ck-editor')?.prepend(elm);
	}

	// emit change input event with the new content
	inputChanged({ editor }: CKEditor4.EventInfo): void {
		if (this.inputChange.observers.length === 0) {
			this.inputChange.pipe(debounceTime(DEBOUNCE_TIME), distinctUntilChanged()).subscribe(editorData => {
				this.changed.emit(editorData);
				this.generatePageBreaks();
			});
		}
		this.inputChange.next(editor?.getData() as string);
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
