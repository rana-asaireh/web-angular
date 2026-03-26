import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Applicant } from '@shared/models/applicant';
import { Profile } from '@shared/models/profile.model';
import { Stage } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FormGroup } from '@angular/forms';
import { USER_TYPES } from '@shared/constants/users';
import { ChecklistResponse } from '@shared/models/checklist.mode';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-application-sub-stages',
	templateUrl: './application-sub-stages.component.html',
	styleUrls: ['./application-sub-stages.component.scss'],
})
export class ApplicationSubStagesComponent implements OnInit {
	@Input() profileFields!: Profile;
	@Input() application!: Applicant;
	@Input() stages: Stage[] = [];
	@Input() jobPost!: any;
	@Input() stageToView: Stage | undefined;
	@Input() applicationId = '';
	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();
	@Output() checklistValuesChanged = new EventEmitter();
	checklistValues: ChecklistResponse[] = [];
	HIRING_PROCESS = 'hiring_process';
	PROFILE = 'profile';
	PROCESS_LOGS = 'process_logs';
	TEAM_FEEDS = 'team_feeds';
	RATING = 'rating';
	QUESTIONNAIRE = 'questionnaire';
	DOCUMENTS = 'documents';
	activeTab = this.HIRING_PROCESS;
	isHiringProcessTabVisible = false;
	isProfileTabVisible = false;
	isProcessLogsTabVisible = false;
	isTeamFeedsTabVisible = false;
	isRatingTabVisible = false;
	isQuestionnaireTabVisible = false;
	isDocumentsTabVisible = false;
	formGroup: FormGroup = new FormGroup({});
	document = document;

	constructor(
		private currentUserService: CurrentUserService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnInit(): void {
		this.isHiringProcessTabVisible = this.canAccessTab(this.HIRING_PROCESS);
		this.isProfileTabVisible = this.canAccessTab(this.PROFILE);
		this.isProcessLogsTabVisible = this.canAccessTab(this.PROCESS_LOGS);
		this.isTeamFeedsTabVisible = this.canAccessTab(this.TEAM_FEEDS);
		this.isRatingTabVisible = this.canAccessTab(this.RATING);
		this.isQuestionnaireTabVisible = this.canAccessTab(this.QUESTIONNAIRE);
		this.isDocumentsTabVisible = this.canAccessTab(this.DOCUMENTS);
	}

	changeTab(tabId: string): void {
		this.activeTab = tabId;
	}

	emitRefreshApplicant(): void {
		this.refreshApplicant.emit({});
	}

	canAccessTab(tab: string): boolean {
		return (
			this.currentUserService.getUserType() === USER_TYPES.ADMIN ||
			(this.currentUserService.getUserType() === USER_TYPES.AGENCY && tab === this.HIRING_PROCESS)
		);
	}

	updateTeamFeedsCounter($event: { count: number; type: string }): void {
		if ($event.type === 'updateCounterFromDataBase') {
			this.application.team_feed_count = $event.count;
		} else if ($event.type === 'updateCounter') {
			this.application.team_feed_count += $event.count;
		}
	}

	updateDocumentCounter($event: { count: number; type: string }): void {
		if ($event.type === 'updateCounterFromDataBase') {
			this.application.documents_count = $event.count;
		} else if ($event.type === 'updateCounter') {
			this.application.documents_count += $event.count;
		}
	}

	countDocuments(): void {
		this.talentAcquisitionService
			.getApplicationDocuments({ applicationId: this.application._id })
			.subscribe(data => {
				this.application.documents_count = data?.length;
			});
	}

	get isOnHoldApplication(): boolean {
		return this.talentAcquisitionService.isOnHoldApplication({ application: this.application });
	}
}
