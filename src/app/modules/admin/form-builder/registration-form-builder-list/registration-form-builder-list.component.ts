import { Component, OnInit } from '@angular/core';
import { FilterStatusOptions } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { AddRegistrationFormModalComponent } from '../add-registration-form-modal/add-registration-form-modal.component';

@Component({
	selector: 'hyr-registration-form-builder-list',
	templateUrl: './registration-form-builder-list.component.html',
	styleUrls: ['./registration-form-builder-list.component.scss'],
})
export class RegistrationFormBuilderListComponent implements OnInit {
	constructor(private modalService: NgbModal, private translateService: TranslateService) {}

	ngOnInit(): void {}

	openAddNewRegistrationFormModal(): void {
		const modalReference = this.modalService.open(AddRegistrationFormModalComponent);
		modalReference.componentInstance.header = this.translateService.instant(
			'settings.form_builder.add_new_registration_form',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'talent_acquisition.submit_evaluation_confirmation_body',
		);
		modalReference.result.then(
			() => {},
			() => {},
		);
	}

	submitSearch($event: { query: any; filter: FilterStatusOptions }): void {
		console.log($event);
		// this.searchQuery = {
		//     name: $event.query,
		//     status: $event.filter,
		// };
		// this.getFormsList();
	}
}
