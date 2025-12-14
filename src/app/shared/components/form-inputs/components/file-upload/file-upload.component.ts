import {
	AfterViewInit,
	Component,
	ElementRef,
	EventEmitter,
	Input,
	OnChanges,
	OnDestroy,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild,
} from '@angular/core';
import { InputBase } from '../../input-base';
import { AbstractControl, FormGroup } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { UploaderCaptions, ValidationError } from 'ngx-awesome-uploader';
import { FileUploadAdapter } from './file-upload.adapter';
import { FilePreviewModel } from '@shared/models/FilePreview.model';
import { UploadService } from './file-upload.service';
import { Observable, Subscription, of } from 'rxjs';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

import { ALL_EXTENSIONS, FILE_MAX_SIZE } from '@shared/constants/inputs';
import { environment } from 'src/environments/environment';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PictureModalComponent } from '@shared/components/picture-modal/picture-modal.component';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { RecaptchaService } from 'src/app/modules/auth/recaptcha.service';
import { NUMBER_ROUND_1_DIGITS, DOCUMENT_FILE_TYPES, FILE_TYPES } from '@shared/constants/general';
@Component({
	selector: 'hyr-file-upload',
	templateUrl: './file-upload.component.html',
	styleUrls: ['./file-upload.component.scss'],
})
export class FileUploadComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {
	@Input() input: InputBase<any>;
	@Input() isLoading = false;
	@Input() form: FormGroup = new FormGroup({});
	@Output() inputUpdated = new EventEmitter<any>();
	@Output() fileRemoved = new EventEmitter<any>();
	@Output() uploadStarted = new EventEmitter<any>();
	@Output() uploadFailed = new EventEmitter<void>();
	// TODO:: add type instead of any
	@ViewChild('uploader') uploader: any;
	@ViewChild('dropzoneTemplate', { read: ElementRef }) dropzoneTemplate!: ElementRef;
	maxFileSize = FILE_MAX_SIZE;
	NUMBER_ROUND_1_DIGITS = NUMBER_ROUND_1_DIGITS;
	ALL_EXTENSIONS = ALL_EXTENSIONS;
	isButtonDisabled = false;
	showDeleteIcon = false;
	environment = environment;
	uploadedFile: any;
	adapter = new FileUploadAdapter(this.httpClient, this.currentUserService, this.recaptchaService);
	isCursorNotAllowed = false;
	cropperOptions = { minCropBoxWidth: 55, minCropBoxHeight: 55 };
	isUploading = false;
	captions: UploaderCaptions = {
		dropzone: {
			title: 'title',
			or: 'or',
			browse: 'browse',
		},
		cropper: {
			crop: 'crop',
			cancel: 'cancel',
		},
		previewCard: {
			remove: 'remove',
			uploadError: 'uploadError',
		},
	};
	closeListenerSubscription?: Subscription;
	isImgBroken = false;
	fileSrcs: SafeResourceUrl[] = [];

	constructor(
		public httpClient: HttpClient,
		private uploadService: UploadService,
		private toastService: ToastService,
		public translateService: TranslateService,
		private currentUserService: CurrentUserService,
		private sanitizer: DomSanitizer,
		private modalService: NgbModal,
		private websiteSettignsService: WebsiteSettingsService,
		private recaptchaService: RecaptchaService,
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

	isFileTypes = ({ file }: { file?: File | Blob }) =>
		!!file?.type && FILE_TYPES.some(type => file.type.includes(type));

	isDocumentFileType = ({ file }: { file?: File | Blob }) =>
		!!file?.type && DOCUMENT_FILE_TYPES.some(type => file.type.includes(type));

	ngOnInit(): void {
		this.input.config = {
			fileUploadType: 'drag',
			...this.input.config,
		};
		this.adapter.persist = this.input?.config?.persist || false;
		this.adapter.publicActionId = this.input?.config?.publicActionId || '';
		this.adapter.isUploadedFilePublic = this.input?.config?.isUploadedFilePublic || false;
		this.adapter.isProfilePicture = this.input.key === 'profile_picture';
		this.translateService
			.stream(['others.crop', 'others.cancel'])
			.subscribe((text: { ['others.crop']: string; ['others.cancel']: string }) => {
				this.captions.cropper.crop = text?.['others.crop'];
				this.captions.cropper.cancel = text?.['others.cancel'];
			});
	}

	truncate({ str, num, withDots = false }: { str: string; num: number; withDots?: boolean }): string {
		if (str.length > num) {
			const truncated = str.slice(0, num - 1);
			if (withDots) {
				return truncated.slice(0, -3) + '...';
			}
			return truncated;
		}
		return str;
	}

	ngOnChanges(changes: SimpleChanges): void {
		this.isButtonDisabled =
			this.form?.controls[this.input?.key]?.disabled ||
			this.input?.config?.disabled ||
			this.isLoading ||
			this.input.config?.isDisabled;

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
					this.fileSrcs = this.uploader.files.map((fileItem: FilePreviewModel) =>
						this.sanitizeURL(fileItem.file),
					);
					this.adapter.uploadProgress = 100;
				}
			});
		} else if (!this.input.value && !this.form.value?.[this.input.key] && this.uploader) {
			this.fileSrcs = [];
			this.uploader.setFiles([]);
		}
		if (changes?.input?.currentValue?.config?.isCropEnabled) {
			if (!document.getElementById('cropper-js')) {
				const cropper = document.createElement('script');
				cropper.src = 'https://cdnjs.cloudflare.com/ajax/libs/cropperjs/1.4.3/cropper.min.js';
				cropper.integrity =
					'sha512-OBeUaksFY7oJBSTbco4BSX3E2M0nbipg6HEl2Cb/A4LeGT1noC24aDYzOx11U/HZ44Tfb0Vvm6LiuF/xfssG2A==';
				cropper.crossOrigin = 'anonymous';
				cropper.referrerPolicy = 'no-referrer';
				cropper.id = 'cropper-js';
				cropper.async = true;

				const cropperCSS = document.createElement('link');
				cropperCSS.rel = 'stylesheet';
				cropperCSS.href = 'https://cdnjs.cloudflare.com/ajax/libs/cropperjs/1.4.3/cropper.css';
				cropperCSS.integrity =
					'sha512-Y80rfwzE5ntd1rczBv+UcukBRwgers+5GsoFXxQYQcO5yFaQoRfazzUKpNi7luOehObe+VZNJOFiOsm2MU6yAw==';
				cropperCSS.crossOrigin = 'anonymous';
				cropperCSS.referrerPolicy = 'no-referrer';

				document.body.appendChild(cropper);
				document.body.appendChild(cropperCSS);
			}
			if (
				this.input?.config?.extensions &&
				Array.isArray(this.input?.config?.extensions) &&
				this.input?.config?.extensions.includes('jfif')
			) {
				this.input.config.extensions = this.input.config.extensions.filter(extension => extension !== 'jfif');
			} else if (this.ALL_EXTENSIONS.includes('jfif')) {
				this.ALL_EXTENSIONS = this.ALL_EXTENSIONS.filter(extension => extension !== 'jfif');
			}
		}
		if (changes?.input?.currentValue && this.input?.config?.accept === 'image/*') {
			this.input.config.fileMaxSize =
				this.websiteSettignsService.getWebsiteSettings().picture_size ||
				this.input?.config?.fileMaxSize ||
				FILE_MAX_SIZE;
		}
		if (
			this.input.config &&
			((this.input.key.toLowerCase() === 'file' && this.input.label.toLowerCase() === 'cv') ||
				this.input.key.toLowerCase() === 'cv')
		) {
			this.input.config.fileMaxSize =
				this.websiteSettignsService.getWebsiteSettings().maximum_cv_upload_size ||
				this.input?.config?.fileMaxSize;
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
			this.input?.config?.uploadStarted?.();
			this.fileSrcs = this.uploader.files.map((fileItem: FilePreviewModel) => this.sanitizeURL(fileItem.file));
			this.isImgBroken = false;
			this.isUploading = true;
		}
	}

	fileUploaded(data: any): void {
		this.uploadedFile = data;
		this.form?.controls[this.input?.key]?.setValue(data.uploadResponse.file_key);
		this.inputUpdated.emit(data);
		this.input?.config?.fileUploaded?.({ fileKey: data.uploadResponse.file_key });
		this.isUploading = false;
	}

	uploadFail(): void {
		this.uploadFailed.emit();
		this.input?.config?.uploadFailed?.();
		this.removeFiles();
		this.isUploading = false;
	}

	validationFailed(validationError: ValidationError): void {
		let errorMessage = this.translateService.instant(`validation.${validationError.error.toLowerCase()}`);
		if (this.input.config?.showValidationMsg !== false) {
			if (validationError.error === 'UPLOAD_TYPE' && !this.input.config?.multiple) {
				if (!this.uploader.isValidExtension(validationError.file, validationError.file.name)) {
					return;
				}
				const previousFile = this.getFiles();
				this.removeFiles();
				this.uploader?.handleInputFile(validationError.file, 0);
				this.closeListenerSubscription = this.uploader._cropClosed$.subscribe(() => {
					if (this.getFiles()?.length === 0) {
						this.uploader.setFiles(previousFile);
					}
				});
			} else {
				if (validationError.error === 'FILE_MAX_SIZE') {
					errorMessage = this.translateService.instant(
						`validation.${validationError.error.toLowerCase()}_v1`,
						{
							size: this.input?.config?.fileMaxSize || this.maxFileSize,
						},
					);
				}
				this.toastService.show(errorMessage, { classname: 'bg-danger text-light' });
			}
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
		this.dropzoneTemplate.nativeElement.click();
	}

	defaultValidator(): Observable<boolean> {
		return of(true);
	}

	downloadFile(): void {
		this.uploadService.loadFile(this.fileName).subscribe((data: any) => {
			downloadFileUsingBlob(this.fileName, data);
		});
	}

	sanitizeURL(blob: Blob): SafeResourceUrl {
		const imageUrl = URL.createObjectURL(blob);
		return this.sanitizer.bypassSecurityTrustResourceUrl(imageUrl);
	}

	viewClick({ index }: { index: number }): void {
		const modalReference = this.modalService.open(PictureModalComponent, {
			centered: true,
			size: 'lg',
		});
		modalReference.componentInstance.imgSrc = this.fileSrcs[index];
		modalReference.componentInstance.title = `${this.translateService.instant(
			'talent_acquisition.view',
		)} ${this.translateService.instant(
			this.input?.config?.translationsPrefix
				? this.input?.config?.translationsPrefix + '.' + this.input.label
				: this.input.label,
		)}`;
	}

	ngOnDestroy(): void {
		this.closeListenerSubscription?.unsubscribe();
	}
	get field(): AbstractControl | null {
		return this.form.get(this.input.key);
	}
}
