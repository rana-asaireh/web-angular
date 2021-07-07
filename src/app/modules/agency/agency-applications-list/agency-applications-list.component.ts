import { Location } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { DROPDOWN_VALUES_SECTION_TYPES, getPaginationInitials, STAGE_FIXED_NAMES } from '@shared/constants';
import { Applicants } from '@shared/models/applicant';
import { List } from '@shared/models/dropdown-values.model';
import {
	FilterAccordionSection,
	FilterAccordionSectionBasicChild,
	FilterAccordionSectionChild,
} from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { Stage } from '@shared/models/stages.model';
import { scrollTo } from '@shared/utilities/scroll-to';
import { combineLatest, Observable } from 'rxjs';
import { CountriesAndCitiesService } from '../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { ExperienceLevelsService } from '../../admin/dropdown-values/experience-levels/experience-levels.service';
import { GendersService } from '../../admin/dropdown-values/genders/genders.service';
import { TalentAcquisitionService } from '../../admin/talent-acquisition/services/talent-acquisition.service';
import { AgencyService } from '../services/agency.service';

@Component({
	selector: 'hyr-agency-applications-list',
	templateUrl: './agency-applications-list.component.html',
	styleUrls: ['./agency-applications-list.component.scss'],
})
export class AgencyApplicationsListComponent implements OnInit {
	@Input() jobInfo: { jobId: string; jobTitle: string } | undefined;
	applicationList!: Applicants;
	filterSections: FilterAccordionSection[] = [];
	pagination: Pagination = getPaginationInitials();
	filterParams: { name: string; value: string }[] = [];
	stages: Stage[] = [];

	constructor(
		private location: Location,
		private translateService: TranslateService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private experienceLevelsService: ExperienceLevelsService,
		private gendersService: GendersService,
		private agencyService: AgencyService,
		private router: Router,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnInit(): void {
		this.fillFilterSections();
		this.loadApplicationList(1, []);
		this.loadStages();
	}

	loadApplicationList(page: number, params: { name: string; value: string }[]): void {
		if (this.jobInfo) {
			// if jobInfo exists then load uploaded cvs for this job
			this.loadUploadedCVsList(this.jobInfo?.jobId || '', page, params);
		} else {
			// else load shared applications with agency
			this.loadSharedApplicationsList(page);
		}
	}

	loadSharedApplicationsList(page: number): void {
		this.agencyService.getSharedApplicationsWithAgency(page).subscribe(data => {
			this.applicationList = data;
			this.setPagination(data.page, data.totalDocs, data.limit);
		});
	}

	loadUploadedCVsList(jobPostId: string, page: number, params: { name: string; value: string }[]): void {
		this.agencyService.getUploadedApplicationsToJobPost(jobPostId, { page, params }).subscribe(data => {
			this.applicationList = data;
			this.setPagination(data.page, data.totalDocs, data.limit);
		});
	}

	goBack(): void {
		this.location.back();
	}

	fillFilterSections(): void {
		combineLatest([this.getCountriesList(), this.loadExperienceLevels(), this.loadGendersList()]).subscribe(
			([countriesList, experienceLevelsList, gendersList]) => {
				this.filterSections = [
					{
						type: 'custom',
						key: 'location',
						title: this.translateService.instant('talent_acquisition.location'),
						itemLimit: 1000,
						children: [
							{
								type: 'subSection',
								key: 'country',
								title: this.translateService.instant('talent_acquisition.country'),
								children: this.getSectionChildren(countriesList),
								showSearchBar: true,
							},
							{
								type: 'subSection',
								key: 'city',
								title: this.translateService.instant('talent_acquisition.city'),
								children: [],
							},
						],
					},
					{
						type: 'custom',
						key: 'personalInformation',
						title: this.translateService.instant('talent_acquisition.personal_information'),
						children: [
							new TextBox({
								key: 'name',
								label: 'talent_acquisition.name',
								value: '',
								config: {
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.enter_name',
							}),
							new PhoneInput({
								key: 'mobile_number',
								label: 'talent_acquisition.mobile_number',
								value: '',
								config: {
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.enter_mobile_number',
							}),
							new TextBox({
								key: 'email',
								label: 'talent_acquisition.email',
								value: '',
								type: 'email',
								config: {
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.enter_email',
							}),
							new TextBox({
								key: 'reference_id',
								label: 'talent_acquisition.reference_id_number',
								value: '',
								config: {
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.enter_reference_id_number',
							}),
						],
					},
					{
						type: 'custom',
						key: 'experience_level',
						title: this.translateService.instant('job_seeker.experience_level'),
						children: [
							new Dropdown({
								key: 'experience_level',
								label: 'job_seeker.experience_level',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								options: this.getDropdownOptions(experienceLevelsList),
							}),
						],
					},
					{
						type: 'custom',
						key: 'gender',
						title: this.translateService.instant('job_seeker.gender'),
						children: [
							new Dropdown({
								key: 'gender',
								label: 'job_seeker.gender',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								options: this.getDropdownOptions(gendersList),
							}),
						],
					},
				];
			},
		);
	}

	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_seeker,
			};
		});
	}

	getCountriesList(query: string = ''): any {
		return this.countriesAndCitiesService.getCountriesList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	loadExperienceLevels(term?: string): Observable<List> {
		return this.experienceLevelsService.getExperienceLevelsList(
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		) as Observable<List>;
	}

	loadGendersList(term: string = ''): Observable<List> {
		return this.gendersService.getGendersList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER);
	}

	dropDownSearch(event: any): void {
		let loadOptionsCall: any = null;
		if (event.event.input.key === 'experience_level') {
			loadOptionsCall = this.loadExperienceLevels(event.event.data.term);
		} else if (event.event.input.key === 'gender') {
			loadOptionsCall = this.loadGendersList(event.event.data.term);
		}
		if (loadOptionsCall) {
			loadOptionsCall.subscribe((options: any) => {
				const dropdown = this.getAccordionSectionChildObject(event.key, event.event.input.key) as Dropdown;
				dropdown.options?.splice(0, dropdown.options.length, ...this.getDropdownOptions(options));
			});
		}
	}

	getAccordionSectionChildObject(sectionKey: string, inputKey: string): FilterAccordionSectionChild | null {
		const section = this.filterSections.find(sectionObj => {
			return sectionObj.key === sectionKey;
		});
		if (section) {
			return (
				section.children.find(child => {
					return (child as FilterAccordionSectionBasicChild).key === inputKey;
				}) || null
			);
		}
		return null;
	}

	getDropdownOptions(list: any): any {
		if (list.docs) {
			list = list.docs;
		}
		return list.map((item: any, index: number) => {
			return {
				id: index.toString(),
				key: item._id,
				value: item.job_seeker,
			};
		});
	}

	filterChanged(data: { section: FilterAccordionSection; formGroupValue: any }): void {
		this.filterFormSubmitted(data.formGroupValue);
	}

	filterFormSubmitted(formGroupValue: any): void {
		// TODO: will call filter api
		console.log(formGroupValue);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		scrollTo();
		this.loadApplicationList(this.pagination.page, this.filterParams);
	}

	redirectToUploadCV(): void {
		this.router.navigate(['agency/upload-cv', { jobPost: this.jobInfo?.jobId }]);
	}

	redirectToJobDetails(): void {
		this.router.navigate(['agency/job-details/' + this.jobInfo?.jobId]);
	}

	loadStages(): void {
		this.talentAcquisitionService.getStagesList('', false).subscribe(data => {
			data.splice(data.length - 1, 1); // hide junk
			this.stages = data.filter(stage => {
				return stage.fixed_name !== STAGE_FIXED_NAMES.JUNK;
			});
		});
	}
}
