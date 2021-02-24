import { ProfileService } from './../../services/profile.service';
import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { GeneralInformationModalComponent } from './general-information-modal/general-information-modal.component';
import { DomSanitizer } from '@angular/platform-browser';
import { Profile } from 'src/app/shared/models/profile.model';

@Component({
	selector: 'hyr-general-information',
	templateUrl: './general-information.component.html',
	styleUrls: ['./general-information.component.scss'],
})
export class GeneralInformationComponent implements OnChanges {
	@Input() fields: Profile | undefined;
	generalInformationFields: Profile | undefined;
	profileImage: any;
	profileVideo: any;
	constructor(
		private modalService: NgbModal,
		private profileService: ProfileService,
		private sanitizer: DomSanitizer,
	) {}
	ngOnChanges(changes: SimpleChanges): void {
		this.generalInformationFields = changes.fields.currentValue;
		this.getProfileImage();
	}

	openGeneralInformationModal(): void {
		const createModal = this.modalService.open(GeneralInformationModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
			scrollable: true,
			size: 'xl',
			animation: true,
			windowClass: 'modal-dialog-scrollable',
		});
		createModal.result.then(
			(result: any) => {
				if (result) {
				}
			},
			() => {},
		);
	}

	getProfileImage(): void {
		if (this.generalInformationFields?.profile_picture) {
			this.profileService.getFile(this.generalInformationFields?.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}
}
