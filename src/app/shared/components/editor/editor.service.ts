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
	plugins =
		'lists link image table code help wordcount code image pagebreak fullscreen directionality table fullpage';

	constructor(private httpClient: HttpClient, private currentUserService: CurrentUserService) {
		this.language = this.currentUserService.getCurrentLanguage();
	}

	getConfig({ editorConfig }: { editorConfig?: EditorConfig }): EditorComponentTiny['init'] {
		const { shouldConvertUrl, removeScriptHost } = editorConfig || {};
		return {
			base_url: '/tinymce',
			suffix: '.min',
			height: 400,
			license_key: 'gpl',
			plugins: this.getPlugins({ excludedPlugins: editorConfig?.excludedPlugins }),
			toolbar: this.getToolbar({ excludedButtons: editorConfig?.excludedButtons }),
			menubar: false,
			branding: false,
			relative_urls: false,
			remove_script_host: removeScriptHost ?? true,
			document_base_url: window.location.origin,
			valid_children: '+body[style],+div[style]',
			...(this.language === LANGUAGE.AR && { language: 'ar' }),
			elementpath: false,
			init_instance_callback: editor => this.onReady({ editor }),
			images_upload_handler: (blobInfo?: any, success?: any, failure?: any) =>
				this.getImagesUploadHandler({ blobInfo, success, failure }),
			urlconverter_callback: (url: string, node: any) => {
				if (node === 'img' && shouldConvertUrl) {
					if (!url.startsWith('http')) {
						return `${window.location.origin}/${url.replace(/^\/+/, '')}`;
					}
					return url;
				}

				// Leave other tags unchanged
				return url;
			},
		};
	}

	getImagesUploadHandler({
		blobInfo,
		success,
		failure,
	}: {
		blobInfo: { blob: () => Blob; filename: () => string };
		success: (url: string) => void;
		failure: (err: string) => void;
	}): Promise<string> {
		const file = new File([blobInfo.blob()], blobInfo.filename());
		return new Promise(() => {
			const form = new FormData();
			form.append('file', file);
			form.append('persist', String(true));
			const api = apiPaths.files.upload;
			const req = new HttpRequest('POST', api, form, { reportProgress: true });
			const request = this.httpClient.request<{ file_key: string }>(req);
			this.getImageFileRequest({ request, resolve: success, reject: failure });
		});
	}

	getImageFileRequest({
		request,
		resolve,
		reject,
	}: {
		request: Observable<HttpEvent<{ file_key: string }>>;
		resolve: (url: string) => void;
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

	getToolbar({ excludedButtons }: { excludedButtons?: string[] }) {
		return !excludedButtons?.length
			? this.toolbar
			: this.removeListFromItem({
					list: this.toolbar,
					excludedItemsFromList: excludedButtons,
			  });
	}

	getPlugins({ excludedPlugins }: { excludedPlugins?: string[] }) {
		return !excludedPlugins?.length
			? this.plugins
			: this.removeListFromItem({
					list: this.plugins,
					excludedItemsFromList: excludedPlugins,
			  });
	}

	removeListFromItem({ list, excludedItemsFromList }: { list: string; excludedItemsFromList: string[] }): string {
		const listItem = list.split(' ');
		const updatedItem = listItem.filter(item => !excludedItemsFromList.includes(item));
		return updatedItem.join(' ');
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
