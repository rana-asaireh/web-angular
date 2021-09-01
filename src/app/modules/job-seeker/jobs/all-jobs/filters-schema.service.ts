import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { forkJoin, Observable, Subject } from 'rxjs';
import { Injectable } from '@angular/core';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { CountriesAndCitiesService } from 'src/app/modules/admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { EducationLevelsService } from 'src/app/modules/admin/dropdown-values/education-levels/education-levels.service';
import { ExperienceLevelsService } from 'src/app/modules/admin/dropdown-values/experience-levels/experience-levels.service';
import { FunctionalAreasService } from 'src/app/modules/admin/dropdown-values/functional-area/functional-areas.service';
import { SectorsService } from 'src/app/modules/admin/dropdown-values/sectors/sectors.service';
import { JobSeekerJobsService } from '../job-seeker-jobs.service';

@Injectable({
	providedIn: 'root',
})
export class FiltersSchemaService {
	subject = new Subject<any>();

	constructor(
		private countriesAndCitiesService: CountriesAndCitiesService,
		private sectorsService: SectorsService,
		private experienceLevelsService: ExperienceLevelsService,
		private functionalAreasService: FunctionalAreasService,
		private educationLevelsService: EducationLevelsService,
		private jobSeekerJobsService: JobSeekerJobsService,
	) {}

	getSchema(filters: any[]): Observable<any> {
		const observables: {} = this.buildObservable(filters);
		forkJoin(observables).subscribe(result => {
			this.subject.next(result);
		});
		return this.subject.asObservable();
	}
	buildObservable(filters: any[]): {} {
		const filterObs = filters.filter((item: FilterAccordionSection) => item.dropDownChildren);
		const obs = {};
		this.getAllFilters().forEach(item => {
			const it = filterObs.find((filter: FilterAccordionSection) => item.key === filter.key);
			if (it) {
				obs[item.key] = item.event;
			}
		});
		return obs;
	}

	getAllFilters(): any[] {
		return [
			{
				key: 'country',
				event: this.getCountriesList(),
			},
			{
				key: 'functional_area',
				event: this.getFunctionalAreasList(),
			},
			{
				key: 'sector',
				event: this.getSectorsList(),
			},
			{
				key: 'experience_level',
				event: this.getExperienceLevelsList(),
			},
			{
				key: 'highest_education',
				event: this.getEducationQualificationsList(),
			},
		];
	}

	getCountriesList(query: string = ''): any {
		return this.countriesAndCitiesService.getCountriesList({ name: query }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST);
	}
	getSectorsList(query: string = ''): any {
		return this.sectorsService.getSectorsList({ name: query }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST);
	}

	getExperienceLevelsList(query: string = ''): any {
		return this.experienceLevelsService.getExperienceLevelsList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
		);
	}

	getFunctionalAreasList(query: string = ''): any {
		return this.functionalAreasService.getFunctionalAreasList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
		);
	}

	getEducationQualificationsList(query: string = ''): any {
		return this.educationLevelsService.getEducationLevelsList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
		);
	}
	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_post,
			};
		});
	}
	getFilterItemIndex(key: string, sections: any[]): number {
		return sections.findIndex((filter: FilterAccordionSection) => {
			return filter?.key === key;
		});
	}
	searchUpdated(event: any, sections: any[]): void {
		let loadData: Observable<any> = new Observable();
		switch (event.key) {
			case 'country':
				loadData = this.getCountriesList(event?.event.control?.value);
				break;
			case 'sector':
				loadData = this.getSectorsList(event?.event.control?.value);
				break;
			case 'functional_area':
				loadData = this.getFunctionalAreasList(event?.event.control?.value);
				break;
			case 'experience_level':
				loadData = this.getExperienceLevelsList(event?.event.control?.value);
				break;
			case 'highest_education':
				loadData = this.getEducationQualificationsList(event?.event.control?.value);
				break;
			default:
				break;
		}
		if (loadData) {
			loadData?.subscribe((data: any) => {
				const filterIndex = this.getFilterItemIndex(event.key, sections);
				this.jobSeekerJobsService.fillDropDownOption(data.docs).then((list: any) => {
					sections[filterIndex].children = list;
				});
			});
		}
	}

	// attach count, min/max to filters by mapping with their aggregations
	getFilterFacets(filters: any, schema: any[]): any {
		let newFilters: any[] = [];
		newFilters = schema.map((item: any) => {
			if ((item.type === 'accordion' || item.type === 'subSection') && filters[item.key]) {
				// if had scope for item, then keep only values within this scope
				if (item?.scope?.length && filters[item.key]?.length) {
					filters[item.key] = filters[item.key].filter(
						(filterValue: any) =>
							item.scope.findIndex((scopeItem: any) => scopeItem._id === filterValue._id) > -1,
					);
				}
				return {
					type: item.type,
					key: item.key,
					title: item.title,
					dropDownChildren: true,
					hideSearchBar: true,
					children: this.getSectionCheckboxesList(filters[item.key], item.key),
				};
			} else if (item.type === 'input-range') {
				return {
					type: 'input-range',
					key: item.key,
					title: item.title,
					min:
						filters[item.key + '_from'] && filters[item.key + '_from'].value
							? filters[item.key + '_from'].value
							: 0,
					max:
						filters[item.key + '_to'] && filters[item.key + '_to'].value
							? filters[item.key + '_to'].value
							: 50,
					step: 1,
					children: [],
				};
			} else if (item.type === 'custom') {
				const children = this.getFilterFacets(
					filters,
					schema?.find((filterSection: FilterAccordionSection) => filterSection.key === item.key)
						?.children as FilterAccordionSection[],
				);
				item = {
					...item,
					children
				};
				return item;
			} else {
				return item;
			}
		});

		return newFilters;
	}
	getSectionCheckboxesList(list: any, fieldKey: string): any {
		return (
			(list?.length &&
				list?.map((item: any) => {
					return {
						id: item._id,
						name:
							(item.value?.job_seeker ||
								item.value?.job_post ||
								item[fieldKey]?.job_seeker ||
								item[fieldKey]?.job_post ||
								item._id) + ` (${item.count})`,
					};
				})) ||
			[]
		);
	}
}
