import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { VisaManagementItem } from '@shared/models/visa-management.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { populateDropDownItems } from '@shared/utilities/drop-down-items';
import { ListService } from '../../dropdown-values/list/list.service';
import { JobTemplateService } from '../../job-templates/services/job-template.service';
import { VisaManagementService } from '../service/visa-management.service';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants/inputs';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { Observable, map } from 'rxjs';
import { List } from '@shared/models/dropdown-values.model';
import { Option } from '@shared/components/form-inputs/input-base';

@Component({
	selector: 'hyr-visa-management-form',
	templateUrl: './visa-management-form.component.html',
	styleUrls: ['./visa-management-form.component.scss'],
})
export class VisaManagementFormComponent implements OnInit {
	form = new FormGroup({});
	visaNumber = new TextBox({
		key: 'visa_number',
		label: 'settings.visa_management.visa_number',
		validation: { required: true, min: 0, max: 20 },
	});
	visaJob = new Dropdown({
		key: 'visa_job',
		value: '',
		label: 'settings.visa_management.visa_job',
		placeholder: 'settings.visa_management.visa_job',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
		validation: {
			required: true,
		},
	});
	allowedNationality = new Dropdown({
		key: 'allowed_nationality',
		value: '',
		label: 'settings.visa_management.allowed_nationalities',
		placeholder: 'settings.visa_management.allowed_nationalities',
		options: [],
		config: {
			multiple: true,
			isSearchable: true,
			currentOption: {},
		},
		validation: {
			required: true,
		},
	});
	country = new Dropdown({
		key: 'allowed_country',
		value: '',
		label: 'talent_acquisition.country',
		options: [],
		config: {
			isSearchable: true,
			currentOption: {},
		},
		validation: {
			required: true,
		},
	});
	minDate = generateDateObject(new Date());
	endDate = new Datepicker({
		key: 'visa_end_date',
		label: 'settings.visa_management.end_date',
		validation: {
			required: true,
			min: { ...this.minDate, day: this.minDate.day + 2 },
		},
	});
	issueDate = new Datepicker({
		key: 'visa_issue_date',
		label: 'settings.visa_management.issue_date_v1',
		validation: {
			required: true,
			max: this.minDate.day,
		},
	});
	visaStatus = new Radio({
		key: 'visa_status',
		label: 'settings.visa_management.visa_status',
		config: {
			values: [
				{
					value: true,
					label: '_used',
				},
				{
					value: false,
					label: '_unused',
				},
			],
		},
		validation: { required: true },
	});
	notes = new TextArea({
		key: 'notes',
		label: 'settings.visa_management.notes',
		config: {
			rows: 3,
		},
	});
	visaId = '';
	loading = false;
	currentLanguage = '';

	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private location: Location,
		private inputGeneratorService: InputsGeneratorService,
		private listService: ListService,
		private jobTemplatesService: JobTemplateService,
		private visaManagementService: VisaManagementService,
		private translateService: TranslateService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.currentLanguage = this.translateService.currentLang.toUpperCase();
		this.initializeForm();
		this.getNationalitiesOptions();
		this.getCountriesOptions();
		this.loadJobTemplates();
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.visaId = params.get('id') as string;
			if (this.visaId) {
				this.getVisa(this.visaId);
			}
		});
	}

	getVisa(id: string): void {
		this.visaManagementService.getVisa(id).subscribe(visa => {
			this.form.patchValue({
				visa_number: visa.visa_number,
				visa_job: visa.visa_job._id,
				allowed_country: visa.allowed_country?._id,
				allowed_nationality: visa.allowed_nationality.map(nationality => nationality._id),
				visa_end_date: generateDateObject(visa.visa_end_date),
				visa_issue_date: generateDateObject(visa.visa_issue_date),
				visa_status: visa.visa_status,
				notes: visa.notes,
			});
			if (this.endDate.validation && this.issueDate.validation) {
				const visaIssueDate = new Date(visa.visa_issue_date);
				const minDate = visaIssueDate.setDate(visaIssueDate.getDate() + 1);
				this.endDate.validation.min = { ...generateDateObject(minDate, true) };
			}
			this.visaJob = this.setupCurrentOption(
				{
					id: -1,
					key: visa.visa_job._id,
					value: visa.visa_job.title,
				},
				this.visaJob,
			);
			if (visa.allowed_country) {
				this.country = this.setupCurrentOption(
					{
						id: -1,
						key: visa.allowed_country._id,
						value:
							visa.allowed_country.translations?.[this.currentLanguage]?.job_post ||
							visa.allowed_country.job_post,
					},
					this.country,
				);
			}
			this.allowedNationality = this.setupCurrentOption(
				visa.allowed_nationality.map((allowedNationality, index) => {
					return {
						id: -1 - index,
						key: allowedNationality._id,
						value:
							allowedNationality.translations &&
							allowedNationality.translations[this.translateService.currentLang.toLocaleUpperCase()]
								? allowedNationality.translations[this.translateService.currentLang.toLocaleUpperCase()]
										.job_seeker
								: allowedNationality.job_seeker,
					};
				}),
				this.allowedNationality,
			);
		});
	}

	initializeForm(): void {
		const today = generateDateObject(new Date(), true);
		(this.issueDate.validation || {}).max = { ...today, day: today.day };
		(this.endDate.validation || {}).min = { ...today, day: today.day + 1 };

		this.issueDate.value = { ...today } as any;
		this.endDate.value = { ...today, day: today.day + 1 } as any;
		this.form = this.inputGeneratorService.generateFormGroup([
			this.visaNumber,
			this.visaJob,
			this.allowedNationality,
			this.endDate,
			this.issueDate,
			this.visaStatus,
			this.notes,
			this.country,
		]);
	}

	getNationalitiesOptions(data: { term?: string } = { term: '' }): void {
		this.loadCountries({
			term: data.term,
			dropdownValueSource: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		}).subscribe(response => {
			this.allowedNationality.options = response;
		});
	}

	getCountriesOptions(data: { term?: string } = { term: '' }): void {
		this.loadCountries({ term: data.term, dropdownValueSource: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST }).subscribe(
			response => {
				this.country.options = response;
			},
		);
	}

	loadCountries(data: { term?: string; dropdownValueSource: string }): Observable<Option[]> {
		return this.listService
			.getList(apiPaths.admin.dropdownValues.countries, { name: data.term }, data.dropdownValueSource)
			.pipe(
				map((countries: List) => {
					return populateDropDownItems(countries.docs, data.dropdownValueSource);
				}),
			);
	}

	loadJobTemplates(term = ''): void {
		this.jobTemplatesService.get({ name: term }).subscribe(response => {
			this.visaJob.options = populateDropDownItems(response.docs, 'title');
		});
	}

	goBack(): void {
		this.location.back();
	}

	onSave(): void {
		this.form.markAllAsTouched();
		if (this.form.valid) {
			const payload: VisaManagementItem = {
				visa_number: this.form.value.visa_number,
				visa_job: this.form.value.visa_job,
				allowed_nationality: this.form.value.allowed_nationality,
				allowed_country: this.form.value.allowed_country,
				visa_end_date: yearMonthDay(this.form.value.visa_end_date),
				visa_issue_date: yearMonthDay(this.form.value.visa_issue_date),
				visa_status: this.form.value.visa_status,
				...(this.form.value.notes && { notes: this.form.value.notes }),
			};
			this.loading = true;
			if (this.visaId) {
				// update
				this.updateVisaManagementItem(this.visaId, payload);
			} else {
				// create new
				this.createVisaManagementItem(payload);
			}
		}
	}

	createVisaManagementItem(payload: VisaManagementItem): void {
		this.visaManagementService.createVisa(payload).subscribe(
			() => {
				this.toastService.show(
					this.translateService.instant('settings.visa_management.visa_created_successfully'),
					{ classname: 'bg-success text-light' },
				);
				setTimeout(() => {
					this.loading = false;
					this.router.navigate(['/admin/visa-management']);
				}, REDIRECT_AFTER_TIME);
			},
			() => {
				this.loading = false;
			},
		);
	}

	updateVisaManagementItem(id: string, payload: VisaManagementItem): void {
		this.visaManagementService.updateVisa(id, payload).subscribe(
			() => {
				this.toastService.show(
					this.translateService.instant('settings.visa_management.visa_updated_successfully'),
					{ classname: 'bg-success text-light' },
				);
				setTimeout(() => {
					this.loading = false;
					this.router.navigate(['/admin/visa-management']);
				}, REDIRECT_AFTER_TIME);
			},
			() => {
				this.loading = false;
			},
		);
	}

	setupCurrentOption(currentOption: any, input: Dropdown): Dropdown<any> {
		return {
			...input,
			config: {
				...input.config,
				currentOption,
			},
		};
	}

	issueDateUpdated(): void {
		if (this.endDate?.validation?.min) {
			const issueDate = { ...this.form.controls.visa_issue_date.value };
			issueDate.day += 1;
			this.endDate.validation.min = { ...issueDate };
		}
	}
}
