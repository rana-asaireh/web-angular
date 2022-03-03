import { Component, OnInit } from '@angular/core';
import { TalentAcquisitionService } from '../../../talent-acquisition/services/talent-acquisition.service';
import { InterviewGETModelPaginated } from '@shared/models/interview.model';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { FormGroup } from '@angular/forms';
import { Pagination } from '@shared/models/pagination.model';
import { getPaginationInitials } from '@shared/constants';
import { EvaluationFormLayoutService } from '../../../evaluation-form/evaluation-form-layout-list/evaluation-form-layout.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { FilterAccordionSection, FilterValueSchema } from '@shared/models/filterAccordionSection.model';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { OrgStructureService } from '../../../org-structure/service/org-structure.service';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { scrollTo } from '@shared/utilities/scroll-to';

@Component({
	selector: 'hyr-scheduled-interviews',
	templateUrl: './scheduled-interviews.component.html',
	styleUrls: ['./scheduled-interviews.component.scss'],
})
export class ScheduledInterviewsComponent implements OnInit {
	interviewList!: InterviewGETModelPaginated;
	noResultsFound = false;
	statusFilters: { key: string; label: string; value: string }[] = [
		{ key: 'scheduled', label: 'talent_acquisition.scheduled', value: 'scheduled' },
		{ key: 'completed', label: 'talent_acquisition.completed', value: 'completed' },
	];
	statusCheckBoxes: Checkbox[] = [];
	form: FormGroup = new FormGroup({});
	filterParams: FilterValueSchema[] = [];
	orgStructureDropdown = new Dropdown({
		key: 'org_structure',
		label: '',
		config: {
			hideTopLabel: true,
			multiple: true,
			isSearchable: true,
		},
	});
	filterSections: FilterAccordionSection[] = [];
	pagination: Pagination = getPaginationInitials();
	evaluationFormLayoutContent = '';

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private orgStructureService: OrgStructureService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		private processFilterService: ProcessFiltersService,
		private translate: TranslateService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.translate.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			this.filterSections = this.loadFiltersSchema();
			this.loadInterviews(1);
		});
		this.getActiveLayout();
		this.loadOrgStructures('');
	}

	loadOrgStructures(name: any = ''): void {
		this.orgStructureService.getAll({ name }).subscribe(data => {
			this.orgStructureDropdown.options = data.docs.map((orgStructure, index) => {
				return { id: index, value: orgStructure.name, key: orgStructure._id };
			});
		});
	}

	getActiveLayout(): void {
		this.evaluationFormLayoutService.getActiveLayout().subscribe(layout => {
			this.evaluationFormLayoutContent = layout ? layout.content : '';
		});
	}

	filterChanged(data: { section: FilterAccordionSection; formGroupValue: any }): void {
		const formGroupValue = data.formGroupValue;
		this.filterParams = [
			{
				name: 'date_from',
				control: formGroupValue?.date.dateFrom,
				single: true,
				isDate: true,
			},
			{
				name: 'date_to',
				control: formGroupValue?.date?.dateTo,
				single: true,
				isDate: true,
			},
			{
				name: 'status',
				control: formGroupValue?.status?.status,
				single: true,
			},
			{
				name: 'org_structure',
				control: formGroupValue?.org_structure?.org_structure,
				single: true,
			},
			{
				name: 'job_title',
				control: formGroupValue?.jobTitle?.jobTitle,
				single: true,
			},
		];
		this.loadInterviews(1);
	}

	loadInterviews(page: number): void {
		const params = this.processFilterService.processFilters(this.filterParams);
		this.talentAcquisitionService
			.getInterviews({
				...params,
				page,
				approved: true,
				active_interview: 'active',
			})
			.subscribe((data: any) => {
				const response = this.processFilterService.parseResponse({ data, page });
				this.interviewList = response.responseData;
				this.setPagination(this.pagination?.page, data?.hits?.total?.value, this.pagination.pageSize);
				this.noResultsFound = !data?.hits?.hits?.length;
				scrollTo();
			});
	}

	loadFiltersSchema(): FilterAccordionSection[] {
		return [
			{
				type: 'accordion',
				key: 'date',
				title: this.translate.instant('talent_acquisition.date'),
				isDateRange: true,
				children: [],
			},
			{
				type: 'custom',
				key: 'status',
				title: this.translate.instant('talent_acquisition.status'),
				children: [
					new Radio({
						key: 'status',
						label: '',
						config: {
							classes: 'w-100',
							hideTopLabel: true,
							values: this.statusFilters,
							isNgbRadio: true,
						},
					}),
				],
			},
			{
				type: 'custom',
				key: 'org_structure',
				title: this.translate.instant('man_power_plan.orgStructures'),
				children: [this.orgStructureDropdown],
			},
			{
				type: 'custom',
				key: 'jobTitle',
				title: this.translate.instant('talent_acquisition.job'),
				children: [
					new TextBox({
						key: 'jobTitle',
						label: '',
						value: '',
						config: {
							classes: 'w-100',
							hideTopLabel: true,
						},
					}),
				],
			},
		];
	}

	evaluationFormSubmitted(): void {
		this.loadInterviews(this.pagination.page);
	}

	orgStructureDropDownSearch($event: any): void {
		if ($event.key === this.orgStructureDropdown.key) {
			this.loadOrgStructures($event.event?.data?.term);
		}
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadInterviews(this.pagination.page);
	}
}
