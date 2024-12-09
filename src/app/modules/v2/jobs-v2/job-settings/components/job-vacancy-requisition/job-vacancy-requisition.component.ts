import { Component } from '@angular/core';
import { REQUISITION_TYPE } from '@shared/models/requisition.model';

@Component({
	selector: 'hyr-job-vacancy-requisition',
	templateUrl: './job-vacancy-requisition.component.html',
	styleUrls: ['./job-vacancy-requisition.component.scss'],
})
export class JobVacancyRequisitionComponent {
	REQUISITION_TYPE = REQUISITION_TYPE;
}
