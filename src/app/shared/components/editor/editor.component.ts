import './languages/ar.js';

import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { DEBOUNCE_TIME } from '@shared/constants/general';
import { debounceTime, distinctUntilChanged, of, Subject } from 'rxjs';
import { HttpClient, HttpEventType, HttpRequest } from '@angular/common/http';
import { EditorComponent as EditorComponentTiny } from '@tinymce/tinymce-angular';
import { apiPaths } from '@shared/api-paths';
import { catchError } from 'rxjs/operators';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-editor',
	templateUrl: './editor.component.html',
	styleUrls: ['./editor.component.scss'],
})
export class EditorComponent implements OnChanges {
	@Output() changed = new EventEmitter<any>();
	@Input() editorData = '';
	@Input() isDisabled = false;
	@Input() editorConfig?: {
		removeButtons?: string;
		readOnly?: boolean;
	};
	@Input() withBorder = true;
	@Input() withBottom = true;
	inputChange: Subject<any> = new Subject<any>();
	language = LANGUAGE.EN;
	data = '';
	lastScrollPosition = 0;
	toolbar =
		'code   image  link  undo redo  formatselect  bold italic  pagebreak  fullscreen  alignleft aligncenter alignright alignjustify  bullist numlist outdent indent  removeformat  ltr rtl | fontfamily fontsize ';

	config?: EditorComponentTiny['init'];

	constructor(private httpClient: HttpClient, private currentUserService: CurrentUserService) {
		this.language = this.currentUserService.getCurrentLanguage();
	}

	ngOnChanges() {
		console.log(this.editorConfig?.removeButtons);
		this.config = {
			base_url: '/tinymce',
			suffix: '.min',
			plugins: 'lists link image table code help wordcount code image pagebreak fullscreen directionality',
			toolbar: !this.editorConfig?.removeButtons?.length
				? this.toolbar
				: this.removeButtonsFromToolbar({
						toolbar: this.toolbar,
						buttonsToRemove: this.editorConfig.removeButtons,
				  }),
			menubar: false,
			branding: false,
			valid_children: '+body[style]',
			...(this.language === LANGUAGE.AR && { language: 'ar' }),
			elementpath: false,
			init_instance_callback: this.onReady,
			images_upload_handler: blobInfo => {
				const file = new File([blobInfo.blob()], blobInfo.filename());
				return new Promise((resolve, reject) => {
					const form = new FormData();
					form.append('file', file);
					form.append('persist', String(true));
					const api = apiPaths.files.upload;
					const req = new HttpRequest('POST', api, form, { reportProgress: true });
					const request = this.httpClient.request(req);
					request.subscribe(
						(res: any): any => {
							if (res?.type === HttpEventType.Response) {
								resolve(
									apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(res.body.file_key)),
								);
							}
						},
						catchError(er => {
							reject(er);
							return of({ body: er });
						}),
					);
				});
			},
		};
	}

	onReady(editor: any): void {
		const editorBody = editor.getBody();
		editor.on('key', () => {
			if (editorBody?.parentElement) {
				this.lastScrollPosition = editorBody.parentElement.scrollTop;
			}
		});
		editor.on('change', () => {
			if (this.lastScrollPosition && editorBody.parentElement?.scrollTop) {
				editorBody.parentElement.scrollTop = this.lastScrollPosition;
			}
		});
	}

	// emit change input event with the new content
	inputChanged(value: string): void {
		if (this.inputChange.observers.length === 0) {
			this.inputChange.pipe(debounceTime(DEBOUNCE_TIME), distinctUntilChanged()).subscribe(editorData => {
				this.changed.emit(editorData);
			});
		}
		this.inputChange.next(value);
	}

	removeButtonsFromToolbar({ toolbar, buttonsToRemove }: { toolbar: string; buttonsToRemove: string }): string {
		const toolbarButtons = toolbar.split(' ');
		const buttonsToRemoveArray = buttonsToRemove.split(' ');
		const updatedToolbar = toolbarButtons.filter(button => !buttonsToRemoveArray.includes(button));

		return updatedToolbar.join(' ');
	}
}
