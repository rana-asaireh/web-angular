import { Component, Input, OnInit } from '@angular/core';
import { DynamicFilterService } from '@shared/components/left-side-filter/dynamic-filters/dynamic-filter.service';
import { FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { yearMonthDay } from '@shared/utilities/dates';
import { HttpParams } from '@angular/common/http';

@Component({
	selector: 'hyr-dynamic-filters',
	templateUrl: './dynamic-filters.component.html',
	styleUrls: ['./dynamic-filters.component.scss'],
})
export class DynamicFiltersComponent implements OnInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	dynamicFilterFields: DynamicInput[] = [];
	params = new HttpParams();
	queryKeyTypes = {
		SPECIFIC: 'specific',
		RANGE: 'range',
	};
	@Input() resetFilters = false;

	constructor(
		private dynamicFilterService: DynamicFilterService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.getFilterFields();

		this.router.events.subscribe((event: any) => {
			if (event instanceof NavigationEnd) {
				if (
					Object.entries(this.activatedRoute.snapshot.queryParams).length === 0 ||
					!this.dynamicFilterService.isThereSharedElements(
						this.formFieldKeys,
						Object.keys(this.activatedRoute.snapshot.queryParams),
					)
				) {
					this.formGroup.reset();
					this.dynamicFilterFields.forEach((dynamicFilterField: DynamicInput) => {
						// TODO:: handle this for normal types
						dynamicFilterField.value = [];
						dynamicFilterField.answer = [];
						dynamicFilterField.keyReference = Math.random();
					});
				}

				// if there shared strings thenm we have to handle and loop toreset
				// Object.entries(this.activatedRoute.snapshot.queryParams).forEach(([key, value]: [string, string] ) => {
				//     console.log(key, value)
				//     console.log(this.formGroup)
				//     this.formGroup.patchValue({key: value})
				//     const matchedField = this.dynamicFilterFields.find((field: DynamicInput) => {
				//         return field.key === key;
				//     })
				//     if (matchedField) {
				//         matchedField.value = value;
				//         matchedField.answer = [value];
				//     }
				//
				//     console.log('matchedField', matchedField)
				// });
				// Hide progress spinner or progress bar
				// this.currentRoute = event.url;
				// console.log(event);
				// console.log(this.formGroup)
			}
		});
	}

	dateUpdated($event: any): void {
		this.updateRoute({ key: $event.input.key, value: yearMonthDay($event.event.date) });
	}

	dropDownUpdated($event: any): void {
		this.updateRoute({ key: $event.event.input.key, value: $event.event.id });
	}

	checkboxUpdated($event: any): void {
		this.updateRoute({
			key: $event.event.input.key,
			value: $event.event?.value ? $event.event?.value : $event.event.control.value,
		});
	}

	phoneUpdated($event: any): void {
		this.updateRoute({ key: $event.event.input.key, value: $event.event.control.value });
	}

	sliderRangeUpdated($event: any): void {
		this.updateRoute({
			key: '',
			value: {
				[$event.input.key + '_from']: $event.event.from ? $event.event.from : 0,
				[$event.input.key + '_to']: $event.event.to ? $event.event.to : 10000,
			},
			type: this.queryKeyTypes.RANGE,
		});
	}

	textBoxUpdated($event: any): void {
		this.updateRoute({ key: $event.event.input.key, value: $event.event.date });
	}

	updateRoute(query: { key: string; value?: any; type?: string }): void {
		const queryParamsValue = query.value;
		this.router.navigate([], {
			relativeTo: this.activatedRoute,
			queryParams:
				query.type === this.queryKeyTypes.RANGE ? { ...queryParamsValue } : { [query.key]: queryParamsValue },
			queryParamsHandling: 'merge',
			skipLocationChange: false,
			replaceUrl: true,
		});
	}

	getFilterFields(): any {
		this.dynamicFilterService.getFilterFields().subscribe((data: any) => {
			this.dynamicFilterFields = data;
		});
	}
}
