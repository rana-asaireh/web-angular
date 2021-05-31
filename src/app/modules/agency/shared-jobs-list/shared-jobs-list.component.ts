import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { List } from '@shared/models/dropdown-values.model';
import {
	FilterAccordionSection,
	FilterAccordionSectionBasicChild,
	FilterAccordionSectionChild,
} from '@shared/models/filterAccordionSection.model';
import { FunctionalAreasList } from '@shared/models/functional-areas.model';
import { SectorsList } from '@shared/models/sectors.model';
import { combineLatest, Observable } from 'rxjs';
import { FunctionalAreasService } from '../../admin/dropdown-values/functional-area/functional-areas.service';
import { JobTypesService } from '../../admin/dropdown-values/job-types/job-types.service';
import { SectorsService } from '../../admin/dropdown-values/sectors/sectors.service';

@Component({
	selector: 'hyr-shared-jobs-list',
	templateUrl: './shared-jobs-list.component.html',
	styleUrls: ['./shared-jobs-list.component.scss'],
})
export class SharedJobsListComponent implements OnInit {
	constructor(
		private translateService: TranslateService,
		private sectorsService: SectorsService,
		private functionalAreasService: FunctionalAreasService,
		private jobTypesService: JobTypesService,
	) {}
	filterSections: FilterAccordionSection[] = [];

	ngOnInit(): void {
		this.fillFilterSections();
	}

	fillFilterSections(): void {
		combineLatest([this.loadSectors(), this.loadFunctionalArea(), this.loadJobTypes()]).subscribe(
			([sectorsList, functionalAreasList, jobTypesList]) => {
				this.filterSections = [
					{
						type: 'custom',
						key: 'professionalInformation',
						title: this.translateService.instant('agency.professional_information'),
						children: [
							new Dropdown({
								key: 'sectors',
								label: 'agency.sector',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'agency.sector',
								options: this.getDropdownOptions(sectorsList),
							}),
							new Dropdown({
								key: 'functionalAreas',
								label: 'agency.functional_area',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'agency.functional_area',
								options: this.getDropdownOptions(functionalAreasList),
							}),
							new Dropdown({
								key: 'jobTypes',
								label: 'agency.job_type',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'agency.job_type',
								options: this.getDropdownOptions(jobTypesList),
							}),
						],
					},
				];
			},
		);
	}

	getDropdownOptions(list: any): any {
		if (list.docs) {
			list = list.docs;
		}
		return list.map((item: any, index: number) => {
			return {
				id: index.toString(),
				key: item._id,
				value: item.job_post,
			};
		});
	}

	loadSectors(term?: string): Observable<SectorsList> {
		return this.sectorsService.getSectorsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST);
	}

	loadFunctionalArea(term?: string): Observable<FunctionalAreasList> {
		return this.functionalAreasService.getFunctionalAreasList(
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	loadJobTypes(term?: string): Observable<List> {
		return this.jobTypesService.getJobTypesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST);
	}

	filterChanged(data: { section: FilterAccordionSection; formGroupValue: any }): void {
		this.filterFormSubmitted(data.formGroupValue);
	}

	filterFormSubmitted(formGroupValue: any): void {
		// TODO: call filter APIs
		console.log(formGroupValue);
	}

	dropDownSearch(event: any): void {
		let loadOptionsCall: any = null;
		switch (event.event.input.key) {
			case 'sectors':
				loadOptionsCall = this.loadSectors(event.event.data.term);
				break;
			case 'functionalAreas':
				loadOptionsCall = this.loadFunctionalArea(event.event.data.term);
				break;
			case 'jobTypes':
				loadOptionsCall = this.loadJobTypes(event.event.data.term);
				break;
			default:
				break;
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
}
