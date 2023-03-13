import { Component, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { STATUS } from '@shared/constants/general';
import { AgencyCandidate } from '@shared/models/applicant';

@Component({
	selector: 'hyr-agency-candidate-info',
	templateUrl: './agency-candidate-info.component.html',
	styleUrls: ['./agency-candidate-info.component.scss'],
})
export class AgencyCandidateInfoComponent {
	@Input() candidate!: AgencyCandidate;
	STATUS = STATUS;
	constructor(public translateService: TranslateService) {}
}
