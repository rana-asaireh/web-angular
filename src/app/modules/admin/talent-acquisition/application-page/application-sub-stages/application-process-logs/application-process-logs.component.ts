import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { APPLICATION_PROCESS_LOGS_COMMENT_TYPE } from '@shared/constants';
import { Applicant } from '@shared/models/applicant';
import { ProcessLogs } from '@shared/models/process-logs.model';
import { FilesService } from '@shared/services/files.service';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-application-process-logs',
	templateUrl: './application-process-logs.component.html',
	styleUrls: ['./application-process-logs.component.scss'],
})
export class ApplicationProcessLogsComponent implements OnInit {
	@Input() application!: Applicant;
	logs!: ProcessLogs;
	APPLICATION_PROCESS_LOGS_COMMENT_TYPE = APPLICATION_PROCESS_LOGS_COMMENT_TYPE;
	apiPaths = apiPaths;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		public translateService: TranslateService,
		private filesService: FilesService,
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

	downloadFile(fileKey: string): void {
		this.filesService.getFile(fileKey).subscribe(res => {
			downloadFileUsingBlob(fileKey, res);
		});
	}
}
