import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { JobPost } from '@shared/models/job-post-item.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Stage } from '@shared/models/stages.model';
import { FilesService } from '@shared/services/files.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { MATCHING_SCORE_PENDING, NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-application-details',
	templateUrl: './application-details.component.html',
	styleUrls: ['./application-details.component.scss'],
})
export class ApplicationDetailsComponent {
	@Input() canViewApplicantDetails = false;
	@Input() openApplicationDetails = false;
	@Input() currentLanguage = '';
	@Input() defaultCurrency = '';
	@Input() showJobTitle = false;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() query: any;
	@Input() numberOfSkillsToShow = 3;
	@Input() applicantData!: Applicant;
	@Input() jobDetails!: JobPost | JobPostGETModel;
	@Input() currentStage?: Stage;
	@Input() isCourseApplicationSide = false;
	@Output() applicationOpened = new EventEmitter<void>();
	MATCHING_SCORE_PENDING = MATCHING_SCORE_PENDING;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	constructor(public filesService: FilesService, public modalService: NgbModal) {}
}
