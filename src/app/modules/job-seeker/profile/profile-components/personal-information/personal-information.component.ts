import { Component, Input, OnChanges } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PersonalInformationModalComponent } from './personal-information-modal/personal-information-modal.component';

@Component({
	selector: 'hyr-personal-information',
	templateUrl: './personal-information.component.html',
	styleUrls: ['./personal-information.component.scss'],
})
export class PersonalInformationComponent implements OnChanges {
	@Input() fields: any;
	profileFields: any;
	constructor(private modalService: NgbModal) {}
	ngOnChanges(): void {
		if (this.fields && this.fields?.tags) {
			// this.fields = this.fields;
			this.profileFields = this.fields;
			console.log(this.fields);
		}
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
