import { Injectable } from '@angular/core';
import { LANGUAGE } from '@shared/constants/website-settings';
import { apiPaths } from '@shared/api-paths';
import { HttpClient, HttpEvent, HttpEventType, HttpRequest } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { EditorComponent as EditorComponentTiny } from '@tinymce/tinymce-angular/editor/editor.component';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { EditorConfig } from '@shared/models/editor.model';

@Injectable({
	providedIn: 'root',
})
export class EditorService {
	toolbar =
		'code   image  link  undo redo   bold italic underline strikethrough   pagebreak  fullscreen  alignleft aligncenter alignright alignjustify  bullist numlist outdent indent  removeformat  ltr rtl | sizeselect | fontselect  fontsizeselect| table ';
	language = LANGUAGE.EN;
	lastScrollPosition = 0;

	constructor(private httpClient: HttpClient, private currentUserService: CurrentUserService) {
		this.language = this.currentUserService.getCurrentLanguage();
	}

	getConfig({ editorConfig }: { editorConfig?: EditorConfig }): EditorComponentTiny['init'] {
		return {
			base_url: '/tinymce',
			suffix: '.min',
			plugins:
				'lists link image table code help wordcount code image pagebreak fullscreen directionality table fullpage',
			toolbar: this.getToolbar({ excludedButtons: editorConfig?.excludedButtons }),
			menubar: false,
			branding: false,
			valid_children: '+body[style]',
			...(this.language === LANGUAGE.AR && { language: 'ar' }),
			elementpath: false,
			init_instance_callback: editor => this.onReady({ editor }),
			images_upload_handler: blobInfo => this.getImagesUploadHandler({ blobInfo }),
		};
	}

	private getImagesUploadHandler({
		blobInfo,
	}: {
		blobInfo: { blob: () => Blob; filename: () => string };
	}): Promise<string> {
		const file = new File([blobInfo.blob()], blobInfo.filename());
		return new Promise((resolve, reject) => {
			const form = new FormData();
			form.append('file', file);
			form.append('persist', String(true));
			const api = apiPaths.files.upload;
			const req = new HttpRequest('POST', api, form, { reportProgress: true });
			const request = this.httpClient.request<{ file_key: string }>(req);
			this.getImageFileRequest({ request, resolve, reject });
		});
	}

	private getImageFileRequest({
		request,
		resolve,
		reject,
	}: {
		request: Observable<HttpEvent<{ file_key: string }>>;
		resolve: (value: PromiseLike<string> | string) => void;
		reject: (reason?: any) => void;
	}) {
		request.subscribe(
			res => {
				if (res?.type === HttpEventType.Response && res.body) {
					resolve(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(res?.body?.file_key)));
				}
			},
			catchError(er => {
				reject(er);
				return of({ body: er });
			}),
		);
	}

	private getToolbar({ excludedButtons }: { excludedButtons?: string[] }) {
		return !excludedButtons?.length
			? this.toolbar
			: this.removeButtonsFromToolbar({
					excludedButtons,
			  });
	}

	removeButtonsFromToolbar({ excludedButtons }: { excludedButtons: string[] }): string {
		const toolbarButtons = this.toolbar.split(' ');
		const updatedToolbar = toolbarButtons.filter(button => !excludedButtons.includes(button));

		return updatedToolbar.join(' ');
	}

	onReady({ editor }: { editor: EditorComponentTiny['editor'] }): void {
		const parentElement = editor.getBody()?.parentElement;
		editor.on('key', () => {
			if (parentElement) {
				this.lastScrollPosition = parentElement.scrollTop;
			}
		});
		editor.on('change', () => {
			if (this.lastScrollPosition && parentElement?.scrollTop) {
				parentElement.scrollTop = this.lastScrollPosition;
			}
		});
	}
}
