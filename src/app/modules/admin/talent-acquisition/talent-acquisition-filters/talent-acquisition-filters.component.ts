import { Observable } from 'rxjs';
import { TalentAcquisitionFiltersServiceService } from './talent-acquisition-filters-service.service';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import {
	FilterAccordionSection,
	FilterAccordionSectionBasicChild,
	Filters,
} from '@shared/models/filterAccordionSection.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { AbstractControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';

@Component({
	selector: 'hyr-talent-acquisition-filters',
	templateUrl: './talent-acquisition-filters.component.html',
	styleUrls: ['./talent-acquisition-filters.component.scss'],
})
export class TalentAcquisitionFiltersComponent implements OnInit, OnChanges {
	@Input() hideSearchBar = false;
	@Output() filter: EventEmitter<any> = new EventEmitter();
	@Output() searchReset: EventEmitter<any> = new EventEmitter();
	@Input() filters: Filters | null = null;
	formGroup: FormGroup = new FormGroup({});
	filterSections: FilterAccordionSection[] = [];
	searchTerm = '';
	webSiteSettings: WebsiteSettings | null = null;

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private talentAcquisitionFilterService: TalentAcquisitionFiltersServiceService,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe(webSiteSettings => {
			this.webSiteSettings = webSiteSettings;
		});
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.filters?.currentValue && this.filters && this.webSiteSettings) {
			this.fillFilterSections();
		} else {
			this.setupDefaultFiltersData();
		}
	}

	fillFilterSections(): void {
		if (this.filters) {
			// make a copy of teh previous selected filters
			const preFilters = { ...this.formGroup.value };

			this.filterSections = this.talentAcquisitionFilterService.getFilterFacets(
				this.filters,
				this.webSiteSettings || undefined,
			);
			// give some time for left-side-filter to re-render
			Promise.resolve().then(() => {
				this.formGroup.patchValue(preFilters);
			});
		}
	}

	setupDefaultFiltersData(): void {
		this.talentAcquisitionFilterService.getDefaultFilters().subscribe((value: FilterAccordionSection[]) => {
			this.filterSections = value;
		});
	}

	filterChanged(data: { section: FilterAccordionSection; formGroupValue: any }): void {
		this.filterFormSubmitted(data.formGroupValue);
	}

	filterFormSubmitted(formGroupValue: any): void {
		this.filter.emit(formGroupValue);
	}

	getFilterItemIndex(key: string): number {
		return this.filterSections.findIndex((filter: FilterAccordionSection) => {
			return filter?.key === key;
		});
	}

	subSectionSearchChanged($event: {
		key: string;
		subSectionKey?: string;
		event: {
			control?: AbstractControl;
			input?: InputBase<any>;
		};
	}): void {
		let loadData: Observable<any> = new Observable();
		switch ($event.subSectionKey) {
			case 'country':
				loadData = this.talentAcquisitionFilterService.getCountriesList($event?.event.control?.value);
				break;
			case 'sectors':
				loadData = this.talentAcquisitionFilterService.loadSectors($event?.event.control?.value);
				break;
			case 'functionalAreas':
				loadData = this.talentAcquisitionFilterService.loadFunctionalArea($event?.event.control?.value);
				break;
			case 'studyMajorsList':
				loadData = this.talentAcquisitionFilterService.loadStudyMajorsList($event?.event.control?.value);
				break;
			case 'languages':
				loadData = this.talentAcquisitionFilterService.loadLanguagesList($event?.event.control?.value);
				break;
			case 'nationalities':
				loadData = this.talentAcquisitionFilterService.getCountriesList($event?.event.control?.value);
				break;
			default:
				break;
		}
		loadData?.subscribe(data => {
			const filterIndex = this.getFilterItemIndex($event.key);
			const subSection = this.filterSections[filterIndex].children.find(subSec => {
				return (subSec as FilterAccordionSectionBasicChild).key === $event.subSectionKey;
			});
			if (subSection) {
				(subSection as FilterAccordionSection).children = this.getSectionChildren(data);
			}
			this.searchTerm = $event.event.control?.value;
			this.filterSections = [...this.filterSections];
		});
	}

	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_seeker || item.job_post || item.value,
			};
		});
	}
}
