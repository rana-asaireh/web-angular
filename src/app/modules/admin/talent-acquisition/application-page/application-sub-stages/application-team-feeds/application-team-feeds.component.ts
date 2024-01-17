import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TeamFeed } from '@shared/models/team-feeds.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ADMIN_ROLES } from '@shared/constants/roles';

@Component({
	selector: 'hyr-application-team-feeds',
	templateUrl: './application-team-feeds.component.html',
	styleUrls: ['./application-team-feeds.component.scss'],
})
export class ApplicationTeamFeedsComponent implements OnInit {
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		public translate: TranslateService,
		private currentUserService: CurrentUserService,
		public modal: NgbActiveModal,
	) {}

	@Input() applicationId = '';
	// TODO: zaid need to handle it, we should ask ihab
	@Input() isModal = false;
	@Output() TeamFeedUpdated = new EventEmitter<any>();
	feeds: TeamFeed[] = [];
	formGroup: FormGroup = new FormGroup({});
	notesTextArea: TextArea = new TextArea({
		key: 'notesTextArea',
		label: '',
		placeholder: 'talent_acquisition.write_your_note_here',
		validation: {
			required: true,
		},
		config: {
			rows: 7,
			hideTopLabel: true,
		},
	});
	canDoActionOnJobApplication = false;

	ngOnInit(): void {
		this.formGroup.addControl('notesTextArea', this.inputsGenerator.generateFormControl(this.notesTextArea));
		this.getTeamFeeds();
		this.initRoles();
	}

	initRoles() {
		this.canDoActionOnJobApplication =
			this.currentUserService.canDoActionOnJobApplication() ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_TEAM_FEEDS);
	}

	onSubmit(): void {
		this.talentAcquisitionService
			.postComment(this.applicationId, (this.formGroup.value.notesTextArea as string).trim())
			.subscribe(() => {
				this.getTeamFeeds();
				this.toastService.show(this.translate.instant('talent_acquisition.comment_posted_successfully'), {
					classname: 'bg-success text-light',
				});
				this.TeamFeedUpdated.emit({ count: 1, type: 'updateCounter' });
			});
		this.formGroup.reset();
	}

	getTeamFeeds(): void {
		this.talentAcquisitionService.getTeamFeeds(this.applicationId).subscribe(data => {
			this.feeds = (data as Array<TeamFeed>).reverse();
			this.TeamFeedUpdated.emit({ count: this.feeds.length, type: 'updateCounterFromDataBase' });
		});
	}
}
