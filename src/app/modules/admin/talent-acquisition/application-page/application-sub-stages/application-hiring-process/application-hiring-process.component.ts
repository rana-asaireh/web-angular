import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { APPLICATION_STAGES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Applicant } from '@shared/models/applicant';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-application-hiring-process',
	templateUrl: './application-hiring-process.component.html',
	styleUrls: ['./application-hiring-process.component.scss'],
})
export class ApplicationHiringProcessComponent implements OnInit {
	@Input() application!: Applicant;
	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();
	APPLICATION_STAGES = APPLICATION_STAGES;
	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}
	ngOnInit(): void {}

	moveToShortList(): void {
		this.talentAcquisitionService.moveCandidateToShortList(this.application._id).subscribe(() => {
			this.toastService.show('talent_acquisition.candidate_moved_to_shortlist_successfully', {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.refreshApplicant.emit({});
		});
	}

	shareWithHiringManager(): void {
		this.talentAcquisitionService.shareToHiringManager(this.application._id).subscribe(_ => {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.shared_with_hiring_manager_successfully'),
				{
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			this.refreshApplicant.emit({});
		});
	}

	moveToInterview(): void {
		this.talentAcquisitionService.moveCandidateToInterview(this.application._id).subscribe(_ => {
			this.toastService.show(this.translateService.instant('talent_acquisition.moved_interview_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.refreshApplicant.emit({});
		});
	}
	moveToUnsuccessful(): void {
		this.talentAcquisitionService.rejectCandidate(this.application._id).subscribe(_ => {
			this.toastService.show(
				this.translateService.instant('talent_acquisition.candidate_moved_to_unsuccessful'),
				{
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			this.refreshApplicant.emit({});
		});
	}
}
