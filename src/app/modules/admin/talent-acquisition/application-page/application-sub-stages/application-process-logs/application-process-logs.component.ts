import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Applicant } from '@shared/models/applicant';
import { ProcessLogs } from '@shared/models/process-logs.model';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-application-process-logs',
	templateUrl: './application-process-logs.component.html',
	styleUrls: ['./application-process-logs.component.scss'],
})
export class ApplicationProcessLogsComponent implements OnInit {
	@Input() application!: Applicant;
	logs!: ProcessLogs;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		public translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.getProcessLogs(this.application._id);
	}

	getProcessLogs(applicationId: string): void {
		this.talentAcquisitionService.getProcessLogs(applicationId).subscribe(data => {
			this.logs = data;
			this.logs.stages.reverse();
		});
	}
}
