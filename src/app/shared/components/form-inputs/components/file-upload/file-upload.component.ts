import {
	AfterViewInit,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild,
} from '@angular/core';
import { InputBase } from '../../input-base';
import { FormGroup } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { FilePickerComponent, ValidationError } from 'ngx-awesome-uploader';
import { FileUploadAdapter } from './file-upload.adapter';
import { FilePreviewModel } from '@shared/models/FilePreview.model';
import { UploadService } from './file-upload.service';
import { Observable, of } from 'rxjs';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ALL_EXTENSIONS, FILE_MAX_SIZE } from '@shared/constants/inputs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
@Component({
	selector: 'hyr-file-upload',
	templateUrl: './file-upload.component.html',
	styleUrls: ['./file-upload.component.scss'],
})
export class FileUploadComponent implements OnInit, OnChanges, AfterViewInit {
	@Input() input: InputBase<any>;
	@Input() isLoading = false;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();
	@Output() fileRemoved = new EventEmitter<any>();
	@Output() uploadStarted = new EventEmitter<any>();
	@Output() uploadFailed = new EventEmitter<void>();
	@ViewChild('uploader', { static: true }) uploader: FilePickerComponent | undefined;
	maxFileSize = FILE_MAX_SIZE;
	ALL_EXTENSIONS = ALL_EXTENSIONS;
	isButtonDisabled = false;
	showDeleteIcon = false;
	adapter = new FileUploadAdapter(this.httpClient, this.currentUserService);
	isCursorNotAllowed = false;
	shownFormats = '';

	constructor(
		public httpClient: HttpClient,
		private uploadService: UploadService,
		private toastService: ToastService,
		public translateService: TranslateService,
		private currentUserService: CurrentUserService,
	) {
		this.input = {
			value: '',
			controlType: '',
			key: '',
			label: '',
			placeholder: '',
			validation: {},
			type: '',
			options: [],
			config: {},
		};
	}

	get fileName(): string {
		return this.form.get(this.input.key)?.value;
	}

	ngOnInit(): void {
		this.adapter.persist = this.input?.config?.persist || false;
		this.adapter.publicActionId = this.input?.config?.publicActionId || '';
	}

	ngOnChanges(changes: SimpleChanges): void {
		this.isButtonDisabled =
			this.form?.controls[this.input?.key]?.disabled || this.input?.config?.disabled || this.isLoading;
		this.isCursorNotAllowed =
			this.input?.config?.asButton && (this.isButtonDisabled || this.input?.config?.isReadOnly);

		if (changes?.input?.currentValue?.value && this.input?.config?.showPreviewContainer) {
			this.uploadService.loadFile(this.input.value || '').subscribe(file => {
				if (this.uploader) {
					const files = [
						{
							fileName: this.input.value || '',
							file,
							skipUpload: true,
						},
					] as FilePreviewModel[];
					this.uploader.setFiles(files);
				}
			});
		} else if (!this.input.value && !this.form.value?.[this.input.key] && this.uploader) {
			this.uploader.setFiles([]);
		}

		if (changes?.input?.currentValue) {
			console.log(this.input);
			this.showFileExtensions();
		}
	}

	ngAfterViewInit(): void {
		if (this.input.config?.isReadOnly) {
			const uploaderId = document?.querySelector('#' + this.input.key) as any;
			const uploadInput = uploaderId?.querySelector('#fileInput') as any;
			if (uploadInput) {
				uploadInput.disabled = true;
			}
		}
	}

	fileAdded(): void {
		if (this.uploader) {
			this.uploadStarted.emit({});
		}
	}

	fileUploaded(data: any): void {
		this.form?.controls[this.input?.key]?.setValue(data.uploadResponse.file_key);
		this.inputUpdated.emit(data);
	}

	validationFailed(validationError: ValidationError): void {
		if (this.input.config?.showValidationMsg !== false) {
			this.toastService.show(
				this.translateService.instant(`validation.${validationError.error.toLowerCase()}`, {
					size: this.input?.config?.fileMaxSize || this.maxFileSize,
				}),
				{ classname: 'bg-danger text-light', delay: TOAST_DEFAULT_DELAY },
			);
		}
	}

	getFiles(): any {
		return this.uploader?.files;
	}

	removeFiles(): void {
		if (this.uploader) {
			this.uploader.setFiles([]);
			this.form?.controls[this.input.key]?.setValue('');
		}
		this.form?.controls[this.input.key]?.markAsTouched();
		this.fileRemoved.emit(this.input);
	}
	showUploadFileDialog(): void {
		document.getElementById('dropzoneTemplate')?.click();
	}

	defaultValidator(): Observable<boolean> {
		return of(true);
	}

	downloadFile(): void {
		this.uploadService.loadFile(this.fileName).subscribe((data: any) => {
			downloadFileUsingBlob(this.fileName, data);
		});
	}

	showFileExtensions(): void {
		this.shownFormats = (this.input.config?.extensions?.length > 3
			? this.input.config?.extensions.slice(0, 3).concat(...['. . .'])
			: this.input.config?.extensions || this.ALL_EXTENSIONS
		)?.join(this.translateService.instant('others.comma') + ' ');
	}
}
