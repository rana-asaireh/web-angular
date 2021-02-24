import { ProfileBaseComponent } from './../profile-base/profile-base.component';
import { Component } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PersonalInformationModalComponent } from './personal-information-modal/personal-information-modal.component';

@Component({
	selector: 'hyr-personal-information',
	templateUrl: './personal-information.component.html',
	styleUrls: ['./personal-information.component.scss'],
})
export class PersonalInformationComponent extends ProfileBaseComponent {
	schema = {
		nationality: false,
		marital_status: false,
		gender: false,
		visa_status: false,
		driving_license: false,
		languages: false,
	};

	constructor(private modalService: NgbModal) {
		super();
	}

	openPersonalInformationModal(): void {
		const createModal = this.modalService.open(PersonalInformationModalComponent, {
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
}
