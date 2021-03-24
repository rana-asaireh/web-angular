import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { TeamFeed } from '@shared/models/team-feeds.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';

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
		private translate: TranslateService,
	) {}

	@Input() applicationId = '';
	feeds: TeamFeed[] = [];
	form: FormGroup = new FormGroup({});
	notesTextArea: TextArea = new TextArea({
		key: 'notesTextArea',
		label: '',
		validation: {
			required: true,
		},
		config: {
			rows: 2,
			classes: 'fs-14',
		},
	});

	ngOnInit(): void {
		this.form.addControl('notesTextArea', this.inputsGenerator.generateFormControl(this.notesTextArea));
		this.getTeamFeeds();
	}

	onSubmit(): void {
		this.talentAcquisitionService
			.postComment({
				job_application: this.applicationId,
				comment: (this.form.value.notesTextArea as string).trim(),
			})
			.subscribe(() => {
				this.getTeamFeeds();
				this.toastService.show(this.translate.instant('talent_acquisition.comment_posted_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			});
		this.form.reset();
	}

	getTeamFeeds(): void {
		this.talentAcquisitionService.getTeamFeeds(this.applicationId).subscribe(data => {
			this.feeds = (data as Array<TeamFeed>).reverse();
		});
	}
}
