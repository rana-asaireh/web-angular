import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Component, Input, OnInit } from '@angular/core';
import { RegistrationFormSection } from '@shared/models/registration-form.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EditCustomProfileSectionModalComponent } from './edit-custom-profile-section-modal/edit-custom-profile-section-modal.component';
import { Profile } from '@shared/models/profile.model';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { downloadFile, isVideo, viewFile } from '@shared/utilities/download-file';
import { COMPOSITE, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';
import { isURL } from '@shared/utilities/string';
import { ActivatedRoute, Router } from '@angular/router';
import { PictureModalService } from '@shared/components/picture-modal/picture-modal.service';
@Component({
	selector: 'hyr-profile-custom-fields',
	templateUrl: './profile-custom-fields.component.html',
	styleUrls: ['./profile-custom-fields.component.scss'],
})
export class ProfileCustomFieldsComponent implements OnInit {
	@Input() customSections: RegistrationFormSection[] = [];
	@Input() profileData!: Profile;
	@Input() editable = true;
	registrationStepFormGroup = new FormGroup({
		id: new FormControl(''),
		sections: new FormArray([]),
	});
	@Input() sectionsFormArray: FormArray = new FormArray([]);
	registrationFormStep: any;
	composite = COMPOSITE;
	lang = '';
	inputBuilderTypes = INPUT_BUILDER_TYPES;
	constructor(
		public modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private translate: TranslateService,
		private router: Router,
		private route: ActivatedRoute,
		public pictureModalService: PictureModalService,
	) {}

	ngOnInit(): void {
		this.registrationFormStep = {
			sections: this.customSections,
		};
		this.lang = this.currentUserService.getCurrentLanguage();
	}

	getCustomFieldFile(file: string): string {
		return apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(file));
	}

	isDataUrl(data: string): boolean {
		return isURL(data);
	}

	isImage(file: string): boolean {
		return (
			file?.slice(-4) === 'jpeg' ||
			file?.slice(-3) === 'jpg' ||
			file?.slice(-3) === 'png' ||
			file?.slice(-3) === 'gif'
		);
	}

	downloadFile(fileKey: string): void {
		const fileUrl = apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileKey));
		if (!isVideo(fileKey)) {
			viewFile(fileUrl, fileKey, this.route, this.router);
		} else {
			downloadFile(fileUrl);
		}
	}

	editCustomField(
		section: RegistrationFormSection,
		sectionIndex: number,
		fieldIndex: number,
		field: DynamicInput,
	): void {
		const inputConfigModalReference = this.modalService.open(EditCustomProfileSectionModalComponent, {
			size: field.type === COMPOSITE ? 'xl' : 'lg',
			centered: true,
			backdrop: 'static',
		});

		inputConfigModalReference.componentInstance.customSections = this.customSections;
		inputConfigModalReference.componentInstance.sectionsFormArray = this.sectionsFormArray;
		inputConfigModalReference.componentInstance.section = section;
		inputConfigModalReference.componentInstance.sectionIndex = sectionIndex;
		inputConfigModalReference.componentInstance.profileData = this.profileData;
		inputConfigModalReference.componentInstance.fieldToEdit = field;
		inputConfigModalReference.componentInstance.activeFieldIndex = fieldIndex;
		inputConfigModalReference.result.then(
			(updatedField: any) => {
				this.profileData.custom_fields[updatedField.key] = JSON.parse(JSON.stringify(updatedField.data));
				if (field.type === INPUT_BUILDER_TYPES.DROPDOWN_LIST && field.multiple) {
					const options = updatedField.data as DropdownItem[];
					this.profileData[updatedField.key] = options.map(option => option._id);
				} else {
					this.profileData[updatedField.key] = JSON.parse(JSON.stringify(updatedField.data));
				}
				this.toastService.show(this.translate.instant('settings.form_builder.field_updated_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
			() => {},
		);
	}
}
