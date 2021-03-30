import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { TimePicker } from '@shared/components/form-inputs/components/time-picker/time-picker';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { FIXED_ROLES, INTERVIEW_CHANNEL, INTERVIEW_TIME_TYPE } from '@shared/constants';
import { AdminsList } from '@shared/models/admin.model';
import { EvaluationForms } from '@shared/models/evaluation-forms.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { combineLatest, Observable } from 'rxjs';
import { EvaluationFormService } from 'src/app/modules/admin/evaluation-form/service/evaluation-form.service';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Applicant } from '@shared/models/applicant';
import { TimezonesService } from '@shared/services/timezones/timezones.service';
import { Timezone } from '@shared/models/timezones';
import { TalentAcquisitionService } from '../../../../services/talent-acquisition.service';
@Component({
	selector: 'hyr-interview-action-from',
	templateUrl: './interview-action-from.component.html',
	styleUrls: ['./interview-action-from.component.scss'],
})
export class InterviewActionComponent implements OnInit {
	@Input() application!: Applicant;
	@Input() form: FormGroup = new FormGroup({});
	INTERVIEW_DURATIONS_CUSTOM = 'custom';
	interviewDurations: any = [15, 30, 45, 60, this.INTERVIEW_DURATIONS_CUSTOM];
	adminsList!: AdminsList;
	evaluationFormsList!: EvaluationForms;
	interviewersDropdown!: Dropdown;
	interviewChannel!: InputBase<string | boolean>;
	addressDetails!: InputBase<string>;
	evaluationFormsDropdown!: Dropdown<{}>;
	interviewId!: InputBase<string>;
	interviewPassCode!: InputBase<string>;
	interviewTimeType = Object.values(INTERVIEW_TIME_TYPE);

	INTERVIEW_TIME_TYPE = INTERVIEW_TIME_TYPE;
	date!: Datepicker;
	time!: TimePicker;
	timeZoneDropdown!: Dropdown<{}>;
	interviewTabInitialized = false;
	customDuration!: TextBox<string>;
	timezones: Timezone[] = [];
	INTERVIEW_CHANNEL = INTERVIEW_CHANNEL;
	editMode = false;

	constructor(
		private usersService: UsersService,
		private evaluationFormsService: EvaluationFormService,
		private inputsGeneratorService: InputsGeneratorService,
		private timezonesService: TimezonesService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnInit(): void {
		this.loadInterviews(this.application).subscribe((interviews: any) => {
			if (interviews.length) {
			} else {
				// if we do not have any interview, then show setup interview form
				combineLatest([this.loadInterviewers(), this.loadEvaluationForms(), this.loadTimeZones()]).subscribe(
					([adminsList, evaluationFormsList, timezones]) => {
						this.adminsList = adminsList;
						this.evaluationFormsList = evaluationFormsList;
						this.timezones = timezones;
						this.prepareInterViewForm();
					},
				);
			}
		});
	}

	loadInterviews(application: Applicant): Observable<any> {
		return this.talentAcquisitionService.getInterviews(application._id);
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
			value: INTERVIEW_CHANNEL.ONLINE,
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
		this.interviewId = new TextBox({
			key: 'interviewId',
			label: 'talent_acquisition.interview_id',
			validation: { required: true },
		});
		this.interviewPassCode = new TextBox({
			key: 'interviewPassCode',
			label: 'talent_acquisition.interview_pass_code',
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
			validation: {
				required: true,
			},
			options: this.timezones.map((timezone, index) => {
				return {
					id: index,
					key: timezone.name,
					value: timezone.name,
				};
			}),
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
			this.interviewersDropdown.key,
			this.inputsGeneratorService.generateFormControl(this.interviewersDropdown),
		);
		this.form.addControl(
			this.interviewChannel.key,
			this.inputsGeneratorService.generateFormControl(this.interviewChannel),
		);
		this.form.addControl(this.interviewId.key, this.inputsGeneratorService.generateFormControl(this.interviewId));
		this.form.addControl(
			this.interviewPassCode.key,
			this.inputsGeneratorService.generateFormControl(this.interviewPassCode),
		);
		this.form.addControl(
			this.evaluationFormsDropdown.key,
			this.inputsGeneratorService.generateFormControl(this.evaluationFormsDropdown),
		);
		this.form.addControl('interviewDuration', new FormControl(''));
		// simulate selecting fixed time interview
		this.form.addControl('interviewTimeType', new FormControl(INTERVIEW_TIME_TYPE.FIXED));
		this.interviewTimeTypeClicked();
	}

	loadInterviewers(): Observable<any> {
		return this.usersService.getAdminWithRole(FIXED_ROLES.interviewer.key);
	}

	loadEvaluationForms(): Observable<any> {
		return this.evaluationFormsService.getAll({});
	}

	loadTimeZones(): Observable<any> {
		return this.timezonesService.loadTimeZones();
	}

	interviewTimeTypeClicked(): void {
		if (this.form.value.interviewTimeType === INTERVIEW_TIME_TYPE.FIXED) {
			// here we have to add some inputs for fix time interview
			this.form.addControl(this.date.key, this.inputsGeneratorService.generateFormControl(this.date));
			this.form.addControl(
				this.timeZoneDropdown.key,
				this.inputsGeneratorService.generateFormControl(this.timeZoneDropdown),
			);
			this.form.addControl(this.time.key, this.inputsGeneratorService.generateFormControl(this.time));
		} else {
			this.form.removeControl(this.date.key);
			this.form.removeControl(this.timeZoneDropdown.key);
			this.form.removeControl(this.time.key);
		}
	}

	interviewChannelUpdated($event: any): void {
		if ($event.value === INTERVIEW_CHANNEL.FACE_TO_FACE) {
			// here we need to addressDetails input
			this.form.removeControl(this.interviewId.key);
			this.form.removeControl(this.interviewPassCode.key);
			this.form.addControl(
				this.addressDetails.key,
				this.inputsGeneratorService.generateFormControl(this.addressDetails),
			);
		} else {
			// here we need to remove addressDetails input if it exist
			this.form.removeControl(this.addressDetails.key);
			this.form.addControl(
				this.interviewId.key,
				this.inputsGeneratorService.generateFormControl(this.interviewId),
			);
			this.form.addControl(
				this.interviewPassCode.key,
				this.inputsGeneratorService.generateFormControl(this.interviewPassCode),
			);
		}
	}
	interviewDurationsClicked($event: any): void {
		if ($event.srcElement?.value === this.INTERVIEW_DURATIONS_CUSTOM) {
			// here we need to custom duration input
			this.form.addControl(
				this.customDuration.key,
				this.inputsGeneratorService.generateFormControl(this.customDuration),
			);
		} else {
			// here we need to remove customDuration input if it exist
			this.form.removeControl(this.customDuration.key);
		}
	}
}
