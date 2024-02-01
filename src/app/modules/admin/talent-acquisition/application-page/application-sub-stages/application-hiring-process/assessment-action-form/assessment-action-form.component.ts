import { Component, Input, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TimePicker } from '@shared/components/form-inputs/components/time-picker/time-picker';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Applicant } from '@shared/models/applicant';
import { Assessment, AssessmentList, AssessmentSubmission } from '@shared/models/assessment.model';
import { DynamicInput, SearchEvent } from '@shared/models/dynamic-input.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Stage } from '@shared/models/stages.model';
import { Timezone } from '@shared/models/timezones.model';
import { TimezonesService } from '@shared/services/timezones/timezones.service';
import { generateDateObject } from '@shared/utilities/dates';
import { combineLatest } from 'rxjs';
import { AssessmentsService } from 'src/app/modules/admin/assessment-builder/services/assessments.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-assessment-action-form',
	templateUrl: './assessment-action-form.component.html',
	styleUrls: ['./assessment-action-form.component.scss'],
})
export class AssessmentActionFormComponent implements OnChanges, OnDestroy {
	@Input() editableMode = true;
	@Input() application!: Applicant;
	@Input() jobPost!: JobPostGETModel;
	@Input() assessmentForm: FormGroup = new FormGroup({});
	@Input() activeAssessment?: AssessmentSubmission;
	@Input() editMode = false;
	currentStage?: Stage;
	assessmentList!: AssessmentList;
	assessmentInput: DynamicInput | undefined;
	startDate: DynamicInput = {
		key: 'start_date',
		label: 'talent_acquisition.start_date',
		type: INPUT_BUILDER_TYPES.DATE,
		validations: {
			min: generateDateObject(new Date()),
			exists: true,
		},
	};
	startTime: TimePicker = new TimePicker({
		key: 'start_time',
		label: 'talent_acquisition.start_time',
		validation: { required: true },
		config: {
			meridian: true,
			spinners: false,
		},
	});
	timeZone: DynamicInput | undefined;
	timezones: Timezone[] = [];
	language = '';
	canDoActionOnJobApplication = false;

	constructor(
		private assessmentService: AssessmentsService,
		private timezonesService: TimezonesService,
		private inputsGeneratorService: InputsGeneratorService,
		private translateService: TranslateService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.editMode?.currentValue) {
			this.initialInputs();
		}
		this.initRoles();
	}

	initRoles() {
		this.canDoActionOnJobApplication = this.currentUserService.canDoActionOnJobApplication();
	}

	initialAssessmentDropDown(): void {
		this.assessmentInput = {
			key: 'assessment',
			label: 'assessment_builder.assessments',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			validations: {
				exists: true,
			},
			options: this.assessmentList?.docs.map((assessment: Assessment) => {
				return {
					_id: assessment._id || '',
					option: assessment.name || '',
				};
			}),
		};
	}

	initialTimezoneDropDown(): void {
		this.timeZone = {
			key: 'timezone',
			label: 'talent_acquisition.time_zone',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			validations: {
				exists: true,
			},
			options: this.timezones.map((timezone, index) => {
				return {
					_id: timezone.name || '',
					option: this.translateService.instant(`interview.timezone.${timezone.name}`),
					id: index,
				};
			}),
		};
	}

	initialInputs(): void {
		this.assessmentForm.addControl(
			this.startTime.key,
			this.inputsGeneratorService.generateFormControl(this.startTime),
		);
		combineLatest([this.assessmentService.getAssessments(), this.timezonesService.loadTimeZones()]).subscribe(
			([assessments, timezones]) => {
				this.assessmentList = assessments;
				this.timezones = timezones;
				this.initialAssessmentDropDown();
				this.initialTimezoneDropDown();
			},
		);
	}

	assessmentDropdownSearched($event: SearchEvent): void {
		this.assessmentService.getAssessments({ query: $event.data.term || '' }).subscribe(assessmentsResponse => {
			$event.input.options = assessmentsResponse.docs.map((assessment, index: number) => {
				return {
					id: index,
					key: assessment._id || '',
					value: assessment.name || '',
				};
			});
		});
	}

	ngOnDestroy(): void {
		this.assessmentForm.reset();
	}
}
