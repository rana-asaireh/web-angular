import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-edit-employee-form',
	templateUrl: './edit-employee-form.component.html',
	styleUrls: ['./edit-employee-form.component.scss'],
})
export class EditEmployeeFormComponent implements OnInit {
	form: FormGroup = new FormGroup({});
	isEditMode = false;
	selectedTalents: any[] = [];
	compensationAndBenefitItems: any[] = [];
	jobDetailsItems: any[] = [];

	constructor(private router: Router) {}

	ngOnInit(): void {
		this.isEditMode = this.router.url.includes('edit');
	}

	onSubmit(): void {
		const payload = {
			additional_info: this.prepareAdditionalInformationPayload(),
			key_talents: this.prepareKeyTalentsPayload(),
			compensations_benefits: this.prepareCompensationAndBenefitsPayload(),
			job_details: this.prepareJobDetailsPayload(),
		};
		console.log(payload);
		console.log(JSON.stringify(payload));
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
		};
	}

	prepareKeyTalentsPayload(): any {
		return this.selectedTalents.map(selectedTalent => {
			return {
				key_talent: selectedTalent.keyTalent._id,
				key_talent_remark: selectedTalent.keyTalentRemark,
				performance_result: selectedTalent.performanceResult._id,
				performance_result_remark: selectedTalent.performanceResultRemark,
				year: selectedTalent.year,
			};
		});
	}

	prepareCompensationAndBenefitsPayload(): any {
		return this.compensationAndBenefitItems.map(item => {
			return {
				time: {
					from: item.benefit_time_frame_from
						? yearMonthDay(generateDateObject(item.benefit_time_frame_from, true))
						: null,
					to: item.benefit_time_frame_to
						? yearMonthDay(generateDateObject(item.benefit_time_frame_to, true))
						: null,
				},
				basic_salary: item.basic_salary,
				fixed_ot: item.fixed_ot,
				monthly_fixed_allowance: item.monthly_fixed_allowance,
				base_pay: item.base_pay,
				site_allowance: item.site_allowance,
				position_allowance: item.position_allowance,
				fixed_monthly_cash: item.fixed_monthly_cash,
				incentive: item.incentive,
				total_earnings: item.total_earnings,
				hardship_allowance: item.hardship_allowance,
				accommodation: item.accommodation_live_out_allowance,
				signing_bonus: item.signing_bonus,
				others: item.others,
				certification_allowance: item.certification_allowance,
				total_remuneration: item.total_remuneration,
			};
		});
	}

	prepareJobDetailsPayload(): any {
		return this.jobDetailsItems.map(item => {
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
				project_location: item.project_location,
				project_code: item.project_code,
				pjt_assigning_date: item.project_assigned_date
					? yearMonthDay(generateDateObject(item.project_assigned_date, true))
					: null,
				category: item.category._id,
				product: item.product._id,
				specialty: item.specialty._id,
				recommendation: item.recommendation ? item.recommendation === 'yes' : null,
				recommendation_remark: item.remark,
				vacation: item.vacation,
			};
		});
	}
}
