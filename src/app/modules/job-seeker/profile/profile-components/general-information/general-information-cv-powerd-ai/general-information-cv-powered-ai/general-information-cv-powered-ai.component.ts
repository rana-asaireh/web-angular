import { Component, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { LANGUAGE } from '@shared/constants/website-settings';

@Component({
	selector: 'hyr-general-information-cv-powered-ai',
	templateUrl: './general-information-cv-powered-ai.component.html',
	styleUrls: ['./general-information-cv-powered-ai.component.scss'],
})
export class GeneralInformationCvPoweredAiComponent implements OnInit {
	constructor(public modal: NgbActiveModal) {}

	ngOnInit(): void {}

	downloadCVEnglish() {
		this.modal.close(LANGUAGE.EN);
	}
	downloadCVArabic() {
		this.modal.close(LANGUAGE.AR);
	}
}
