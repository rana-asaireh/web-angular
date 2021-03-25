import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { TimePicker } from '@shared/components/form-inputs/components/time-picker/time-picker';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ACTIONS, FIXED_ROLES, INTERVIEW_CHANNEL, INTERVIEW_TIME_TYPE, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { AdminsList } from '@shared/models/admin.model';
import { Action, Applicant } from '@shared/models/applicant';
import { EvaluationForms } from '@shared/models/evaluation-forms.model';
import { Stage } from '@shared/models/stage';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { ToastService } from '@shared/services/toast/toast.service';
import { hoursMinutesSeconds, yearMonthDay } from '@shared/utilities/dates';
import { combineLatest, Observable } from 'rxjs';
import { EvaluationFormService } from 'src/app/modules/admin/evaluation-form/service/evaluation-form.service';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { TalentAcquisitionService } from '../../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-application-hiring-process',
	templateUrl: './application-hiring-process.component.html',
	styleUrls: ['./application-hiring-process.component.scss'],
})
export class ApplicationHiringProcessComponent implements OnInit, OnChanges {
	@Input() application!: Applicant;
	@Input() stages: Stage[] = [];
	@Output() refreshApplicant: EventEmitter<any> = new EventEmitter();
	nextStage: Stage | null = null;
	ACTIONS = ACTIONS;
	form: FormGroup = new FormGroup({});
	INTERVIEW_DURATIONS_CUSTOM = 'custom';
	interviewDurations: any = [15, 30, 45, 60, this.INTERVIEW_DURATIONS_CUSTOM];
	adminsList!: AdminsList;
	evaluationFormsList!: EvaluationForms;
	interviewersDropdown!: Dropdown;
	interviewChannel!: InputBase<string | boolean>;
	addressDetails!: InputBase<string>;
	evaluationFormsDropdown!: Dropdown<{}>;
	interviewTimeType = Object.values(INTERVIEW_TIME_TYPE);
	INTERVIEW_TIME_TYPE = INTERVIEW_TIME_TYPE;
	date!: Datepicker;
	time!: TimePicker;
	timeZoneDropdown!: Dropdown<{}>;
	interviewTabInitialized = false;
	customDuration!: TextBox<string>;
	currentStage!: Stage;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private inputsGeneratorService: InputsGeneratorService,
		private usersService: UsersService,
		private evaluationFormsService: EvaluationFormService,
	) {}
	ngOnInit(): void {
		if (this.application) {
			this.nextStage = this.getNextStage(this.application);
			const currentStage = this.getCurrentStage(this.application, this.stages);
			if (currentStage) {
				this.currentStage = currentStage;
			}
		}
		combineLatest([this.loadInterviewers(), this.loadEvaluationForms()]).subscribe(
			([adminsList, evaluationFormsList]) => {
				this.adminsList = adminsList;
				this.evaluationFormsList = evaluationFormsList;
				if (this.isCurrentStageContainsInterviewAction()) {
					this.prepareInterViewForm();
				}
			},
		);
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.application?.currentValue) {
			if (this.application) {
				this.nextStage = this.getNextStage(this.application);
				const currentStage = this.getCurrentStage(this.application, this.stages);
				if (currentStage) {
					this.currentStage = currentStage;
				}
			}
		}
	}

	loadInterviewers(): Observable<any> {
		return this.usersService.getAdminWithRole(FIXED_ROLES.interviewer.key);
	}

	loadEvaluationForms(): Observable<any> {
		return this.evaluationFormsService.getAll({});
	}

	getCurrentStage(application: Applicant, stages: Stage[]): Stage | undefined {
		return stages.find(stage => {
			return stage._id === application.current_stage.stage._id;
		});
	}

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

	moveToTheNextStage(): void {}

	getNextStage(application: Applicant): Stage | null {
		const currentStageIndex = this.stages.findIndex((stage: Stage) => {
			return stage._id === application.current_stage.stage._id;
		});
		if (currentStageIndex > -1 && this.stages[currentStageIndex + 1]) {
			return this.stages[currentStageIndex + 1];
		}
		return null;
	}

	isActionsVisible(action: string, actions: Action[]): boolean {
		// return action === ACTIONS.INTERVIEW;
		// TODO: this should check for action instead of fixed interview action
		return !!actions.find((act: Action) => act.name === action);
	}

	isInterviewActionVisible(/* nextStageActions: Action[] */): boolean {
		// TODO: this should check for interview action in the next stage, if so show it here
		// return nextStageActions.find((action: Action) => action.name === ACTIONS.INTERVIEW);
		return this.application.current_stage.stage.name === 'Shared';
	}

	moveToInterview(): void {
		/* this.talentAcquisitionService.moveCandidateToInterview(this.application._id).subscribe(_ => {
			this.toastService.show(this.translateService.instant('talent_acquisition.moved_interview_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.refreshApplicant.emit({});
		}); */
		const newCurrentStage = this.stages.find(stage => stage._id === this.nextStage?._id);
		if (newCurrentStage) {
			this.application.current_stage.stage = newCurrentStage;
		}
		this.nextStage = this.getNextStage(this.application);

		this.prepareInterViewForm();
	}

	isCurrentStageContainsInterviewAction(): boolean {
		// TODO: remove test code
		return this.application.current_stage.stage.name === 'Interview';
		/* const currentStage = this.stages.find(stage => stage._id === this.application.current_stage.stage?._id);
		return !!currentStage?.actions?.find(action => {
			return action.name === ACTIONS.INTERVIEW;
		}); */
	}

	prepareInterViewForm(): void {
		this.interviewTabInitialized = true;
		const fullNamePipe = new FullNamePipe();

		this.interviewersDropdown = new Dropdown({
			key: 'interviewers',
			label: 'talent_acquisition.interviewers',
			config: {
				multiple: true,
			},
			validation: {
				required: true,
			},
			options: this.adminsList.docs.map((admin, index) => {
				return {
					id: index,
					key: admin._id,
					value: fullNamePipe.transform(admin),
				};
			}),
		});
		this.interviewChannel = new Radio({
			key: 'interviewChannel',
			value: false,
			label: 'talent_acquisition.interview_channel.',
			config: {
				hideTopLabel: true,
				values: [
					{ value: INTERVIEW_CHANNEL.ONLINE, label: 'online_interview' },
					{ value: INTERVIEW_CHANNEL.FACE_TO_FACE, label: 'face_to_face_interview' },
				],
			},
			validation: { required: true },
		});

		this.addressDetails = new TextArea({
			key: 'addressDetails',
			label: 'talent_acquisition.address_details',
			config: {
				rows: 2,
			},
			validation: { required: true },
		});

		this.evaluationFormsDropdown = new Dropdown({
			key: 'evaluationForms',
			label: 'talent_acquisition.evaluation_form',
			config: {
				multiple: true,
			},
			validation: {
				required: true,
			},
			options: this.evaluationFormsList.docs.map((evaluationFrom, index) => {
				return {
					id: index,
					key: evaluationFrom._id,
					value: evaluationFrom.name,
				};
			}),
		});
		this.date = new Datepicker({
			key: 'date',
			label: 'talent_acquisition.date',
			placeholder: '',
			validation: { required: true },
		});
		this.time = new TimePicker({
			key: 'time',
			label: 'talent_acquisition.time',
			placeholder: '',
			validation: { required: true },
			config: {
				meridian: true,
				spinners: false,
			},
		});
		this.timeZoneDropdown = new Dropdown({
			key: 'timeZone',
			label: 'talent_acquisition.time_zone',
			config: {
				multiple: true,
			},
			validation: {
				// TODO: make it required
				// required: true,
			},
			options: [],
		});
		this.customDuration = new TextBox({
			key: 'customDuration',
			label: 'talent_acquisition.custom_duration',
			value: '',
			type: 'number',
			validation: {
				required: true,
				min: 1,
			},
		});
		this.form.addControl(
			'interviewers',
			this.inputsGeneratorService.generateFormControl(this.interviewersDropdown),
		);
		this.form.addControl(
			'interviewChannel',
			this.inputsGeneratorService.generateFormControl(this.interviewChannel),
		);
		this.form.addControl('addressDetails', this.inputsGeneratorService.generateFormControl(this.addressDetails));
		this.form.addControl(
			'evaluationForms',
			this.inputsGeneratorService.generateFormControl(this.evaluationFormsDropdown),
		);

		this.form.addControl('interviewDuration', new FormControl(''));
		// simulate selecting fixed time interview
		this.form.addControl('interviewTimeType', new FormControl(INTERVIEW_TIME_TYPE.FIXED));
		this.interViewTimeTypeClicked();
	}

	interViewTimeTypeClicked(): void {
		if (this.form.value.interviewTimeType === INTERVIEW_TIME_TYPE.FIXED) {
			// here we have to add some inputs for fix time interview
			this.form.addControl('date', this.inputsGeneratorService.generateFormControl(this.date));
			this.form.addControl('timeZone', this.inputsGeneratorService.generateFormControl(this.timeZoneDropdown));
			this.form.addControl('time', this.inputsGeneratorService.generateFormControl(this.time));
		} else {
			this.form.removeControl('date');
			this.form.removeControl('timeZone');
			this.form.removeControl('time');
		}
	}

	interviewDurationsClicked(): void {
		if (this.form.value.interviewDurations === this.INTERVIEW_DURATIONS_CUSTOM) {
			// here we need to custom duration input
			this.form.addControl(
				'customDuration',
				this.inputsGeneratorService.generateFormControl(this.customDuration),
			);
		} else {
			// here we need to remove customDuration input if it exist
			this.form.removeControl('customDuration');
		}
	}

	inviteToInterview(): void {
		this.form.markAllAsTouched();
		if (this.form.valid) {
			const formValue = this.form.value;
			this.talentAcquisitionService
				.inviteCandidate({
					job_application: this.application._id,
					type: formValue.interviewTimeType,
					slots: [
						{
							interviewers: formValue.interviewers,
							type: formValue.interviewChannel,
							duration: formValue.interviewDuration,
							time: new Date(yearMonthDay(formValue.date) + ' ' + hoursMinutesSeconds(formValue.time)),
							// TODO: read from timezone dropdown
							timezone: 'Asia/Dubai',
						},
					],
				})
				.subscribe(() => {
					this.toastService.show(this.translateService.instant(''), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
				});
		}
	}
}
