import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { VisaManagementItemGetModel } from '@shared/models/visa-management.model';

@Component({
	selector: 'hyr-visa-details',
	templateUrl: './visa-details.component.html',
	styleUrls: ['./visa-details.component.scss'],
})
export class VisaDetailsComponent implements OnInit {
	@Input() visa!: VisaManagementItemGetModel;
	@Input() primaryColor = '';
	formattedAllowedNationalities = '';
	modalSchema: ModalWrapper = {
		title: 'settings.visa_management.visa_details',
		isSubmitButtonShown: false,
		type: 'submit',
	};

	constructor(public modal: NgbActiveModal, public translateService: TranslateService) {}

	ngOnInit(): void {
		this.formattedAllowedNationalities = this.formatAllowedNationalities(this.visa.allowed_nationality);
	}

	formatAllowedNationalities(allowedNationalities: DropdownListItem[]): string {
		return allowedNationalities
			.map(allowedNationality =>
				allowedNationality.translations &&
				allowedNationality.translations[this.translateService.currentLang.toLocaleUpperCase()]
					? allowedNationality.translations[this.translateService.currentLang.toLocaleUpperCase()].job_seeker
					: allowedNationality.job_seeker,
			)
			.join(', ');
	}
}
