import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { DropdownItem } from '@shared/models/dropdown-list-item.model';
import {
	CompensationAndBenefitItem,
	InternalDatabaseFields,
	JobDetailsItem,
	SelectedSpecialtyItem,
	SelectedTalent,
} from '@shared/models/internal-database.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { InternalDatabaseService } from '../service/internal-database.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';

@Component({
	selector: 'hyr-edit-employee-form',
	templateUrl: './edit-employee-form.component.html',
	styleUrls: ['./edit-employee-form.component.scss'],
})
export class EditEmployeeFormComponent implements OnInit {
	form: FormGroup = new FormGroup({});
	isEditMode = false;
	selectedTalents: SelectedTalent[] = [];
	compensationAndBenefitItems: CompensationAndBenefitItem[] = [];
	jobDetailsItems: JobDetailsItem[] = [];
	specialtyItems: SelectedSpecialtyItem[] = [];
	jobsSeekerId = '';
	internalDatabaseFields: InternalDatabaseFields | undefined;
	loading = false;

	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private internalDatabaseService: InternalDatabaseService,
		private translateService: TranslateService,
		private toastService: ToastService,
		private location: Location,
	) {}

	ngOnInit(): void {
		this.isEditMode = this.router.url.includes('edit');
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.jobsSeekerId = params.get('id') as string;
			this.loadInternalDatabaseFields(this.jobsSeekerId);
		});
	}

	onSubmit(): void {
		this.loading = true;
		const payload = {
			additional_info: this.prepareAdditionalInformationPayload(),
			key_talents: this.prepareKeyTalentsPayload(),
			compensations_benefits: this.prepareCompensationAndBenefitsPayload(),
			job_details: this.prepareJobDetailsPayload(),
			specialties: this.prepareSpecialtyItemsPayload(),
		};
		this.updateInternalDatabaseFields(this.jobsSeekerId, payload);
	}

	updateInternalDatabaseFields(id: string, payload: any): void {
		this.internalDatabaseService.updateInternalDatabaseFields(id, payload).subscribe(() => {
			this.toastService.show(this.translateService.instant('internal_database.employee_updated_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.loading = false;
		});
	}

	prepareAdditionalInformationPayload(): any {
		const formValue = this.form.value;
		return {
			current_status: formValue.current_status,
			ecl_joining_date: yearMonthDay(formValue.ecl_joining_date),
			demobilization_date_planned: yearMonthDay(formValue.demobilization_date_planned),
			demobilization_date_confirmed: yearMonthDay(formValue.demobilization_date_confirmed),
			new_project_name: formValue.new_project_name,
			planned_joining_date: yearMonthDay(formValue.planned_joining_date),
			last_grade: formValue.last_grade,
			remark: formValue.remark,
			org_structure: formValue.org_structure,
			performance_measurement: formValue.performance_measurement,
		};
	}

	prepareKeyTalentsPayload(): any {
		return this.selectedTalents.map(selectedTalent => {
			return {
				key_talent: selectedTalent.keyTalent._id,
				key_talent_remark: selectedTalent.keyTalentRemark,
				performance_result: selectedTalent.performanceResult._id,
				performance_result_remark: selectedTalent.performanceResultRemark,
				year: selectedTalent.year === '' ? null : selectedTalent.year,
			};
		});
	}

	prepareSpecialtyItemsPayload(): any {
		return this.specialtyItems.map(specialtyItem => {
			return {
				specialty: specialtyItem.specialty._id,
				specialty_type: specialtyItem.specialty_type._id,
				specialty_level: specialtyItem.specialty_level._id,
			};
		});
	}

	prepareCompensationAndBenefitsPayload(): any {
		return this.compensationAndBenefitItems
			.map(item => {
				return {
					...item,
					time: {
						from: item.benefit_time_frame_from
							? yearMonthDay(generateDateObject(item.benefit_time_frame_from, true))
							: null,
						to: item.benefit_time_frame_to
							? yearMonthDay(generateDateObject(item.benefit_time_frame_to, true))
							: null,
					},
					accommodation: item.accommodation_live_out_allowance,
					currency: item.currency?._id,
				};
			})
			.map(item => {
				Object.keys(item).forEach(key => {
					if (item[key] === '') {
						item[key] = null;
					}
				});
				return item;
			});
	}

	prepareJobDetailsPayload(): any {
		return this.jobDetailsItems
			.map(item => {
				return {
					time: {
						from: item.job_details_time_frame_from
							? yearMonthDay(generateDateObject(item.job_details_time_frame_from, true))
							: null,
						to: item.job_details_time_frame_to
							? yearMonthDay(generateDateObject(item.job_details_time_frame_to, true))
							: null,
					},
					project_name: item.project_name,
					function: item.function,
					duty: item.duty,
					position: item.position,
					project_location: item.project_location,
					project_code: item.project_code,
					pjt_assigning_date: item.project_assigned_date
						? yearMonthDay(generateDateObject(item.project_assigned_date, true))
						: null,
					category: item.category?._id,
					product: item.product?._id,
					specialty: item.specialty?._id,
					recommendation: item.recommendation ? item.recommendation === 'yes' : null,
					recommendation_remark: item.remark,
					vacation: item.vacation,
				};
			})
			.map(item => {
				Object.keys(item).forEach(key => {
					if (item[key] === '') {
						item[key] = null;
					}
				});
				return item;
			});
	}

	loadInternalDatabaseFields(id: string): void {
		this.internalDatabaseService.getInternalDatabaseFields(id).subscribe(data => {
			this.internalDatabaseFields = data;
			if (!this.isEditMode) {
				this.form.disable();
			}
			if (this.internalDatabaseFields) {
				this.fillInternalDatabaseFields(this.internalDatabaseFields);
			}
		});
	}

	fillInternalDatabaseFields(internalDatabaseFields: InternalDatabaseFields): void {
		this.fillAdditionalInformation(internalDatabaseFields);
		this.fillKeyTalents(internalDatabaseFields);
		this.fillCompensationAndBenefits(internalDatabaseFields);
		this.fillJobDetails(internalDatabaseFields);
		this.fillSpecialtyItems(internalDatabaseFields);
	}

	fillAdditionalInformation(internalDatabaseFields: InternalDatabaseFields): void {
		this.form.patchValue({
			...internalDatabaseFields.additional_info,
			current_status: internalDatabaseFields.additional_info?.current_status?._id,
			ecl_joining_date: internalDatabaseFields.additional_info?.ecl_joining_date
				? generateDateObject(internalDatabaseFields.additional_info?.ecl_joining_date, true)
				: null,
			demobilization_date_planned: internalDatabaseFields.additional_info?.demobilization_date_planned
				? generateDateObject(internalDatabaseFields.additional_info?.demobilization_date_planned, true)
				: null,
			demobilization_date_confirmed: internalDatabaseFields.additional_info?.demobilization_date_confirmed
				? generateDateObject(internalDatabaseFields.additional_info?.demobilization_date_confirmed, true)
				: null,
			planned_joining_date: internalDatabaseFields.additional_info?.planned_joining_date
				? generateDateObject(internalDatabaseFields.additional_info?.planned_joining_date, true)
				: null,
			org_structure: internalDatabaseFields.additional_info?.org_structure?._id,
			performance_measurement: internalDatabaseFields.additional_info?.performance_measurement,
		});
	}

	fillKeyTalents(internalDatabaseFields: InternalDatabaseFields): void {
		this.selectedTalents = internalDatabaseFields.key_talents.map(keyTalent => {
			return {
				keyTalent: { _id: keyTalent.key_talent?._id, name: this.getItemName(keyTalent.key_talent) },
				keyTalentRemark: keyTalent.key_talent_remark,
				performanceResult: {
					_id: keyTalent.performance_result?._id,
					name: this.getItemName(keyTalent.performance_result),
				},
				performanceResultRemark: keyTalent.performance_result_remark,
				year: keyTalent.year?.toString(),
			};
		});
	}

	fillSpecialtyItems(internalDatabaseFields: InternalDatabaseFields): void {
		this.specialtyItems = internalDatabaseFields.specialties.map(specialtyItem => {
			return {
				specialty: { _id: specialtyItem.specialty?._id, name: this.getItemName(specialtyItem.specialty) },
				specialty_type: {
					_id: specialtyItem.specialty_type?._id,
					name: this.getItemName(specialtyItem.specialty_type),
				},
				specialty_level: {
					_id: specialtyItem.specialty_level?._id,
					name: this.getItemName(specialtyItem.specialty_level),
				},
			};
		});
	}

	fillCompensationAndBenefits(internalDatabaseFields: InternalDatabaseFields): void {
		this.compensationAndBenefitItems = internalDatabaseFields.compensations_benefits.map(item => {
			return {
				benefit_time_frame_from: item.time?.from,
				benefit_time_frame_to: item.time?.to,
				accommodation_live_out_allowance: item.accommodation,
				base_pay: item.base_pay,
				basic_salary: item.basic_salary,
				certification_allowance: item.certification_allowance,
				fixed_monthly_cash: item.fixed_monthly_cash,
				fixed_ot: item.fixed_ot,
				hardship_allowance: item.hardship_allowance,
				incentive: item.incentive,
				monthly_fixed_allowance: item.monthly_fixed_allowance,
				others: item.others,
				position_allowance: item.position_allowance,
				signing_bonus: item.signing_bonus,
				site_allowance: item.site_allowance,
				total_earnings: item.total_earnings,
				total_remuneration: item.total_remuneration,
				currency: item.currency,
			};
		});
	}

	fillJobDetails(internalDatabaseFields: InternalDatabaseFields): void {
		this.jobDetailsItems = internalDatabaseFields.job_details.map(item => {
			let recommendationValue = null;
			if (item.recommendation) {
				recommendationValue = 'yes';
			} else if (item.recommendation === false) {
				// if it's false then the recommendation is no
				// if it's not false then the recommendation was not filled
				recommendationValue = 'no';
			}
			return {
				category: { _id: item.category?._id, name: this.getItemName(item.category) },
				job_details_time_frame_from: item.time?.from,
				job_details_time_frame_to: item.time?.to,
				product: { _id: item.product?._id, name: this.getItemName(item.product) },
				project_assigned_date: item.pjt_assigning_date,
				project_code: item.project_code,
				project_location: item.project_location,
				project_name: item.project_name,
				recommendation: recommendationValue,
				remark: item.recommendation_remark,
				specialty: { _id: item.specialty?._id, name: this.getItemName(item.specialty) },
				vacation: item.vacation,
				position: item.position,
				duty: item.duty,
				function: item.function,
			};
		});
	}

	getItemName(item?: DropdownItem, key = 'name'): string {
		const currentLang = this.translateService.currentLang.toUpperCase();
		return item?.translations ? item?.translations[currentLang]?.[key] : '';
	}

	goBack(): void {
		this.location.back();
	}
}
