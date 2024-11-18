import { Component } from '@angular/core';
import { REQUISITION_TYPE } from '@shared/models/requisition.model';

@Component({
	selector: 'hyr-job-vacancy-requisition-submit',
	templateUrl: './job-vacancy-requisition-submit.component.html',
	styleUrls: ['./job-vacancy-requisition-submit.component.scss'],
})
export class JobVacancyRequisitionSubmitComponent {
	REQUISITION_TYPE = REQUISITION_TYPE;
}
