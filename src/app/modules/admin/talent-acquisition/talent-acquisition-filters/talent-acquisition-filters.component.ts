import { TalentAcquisitionFiltersServiceService } from './talent-acquisition-filters-service.service';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FilterAccordionSection, Filters } from '@shared/models/filterAccordionSection.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FormGroup } from '@angular/forms';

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
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(webSiteSettings => {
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
			// make a copy of the previous selected filters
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

	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_seeker || item.job_post || item.value,
			};
		});
	}
}
