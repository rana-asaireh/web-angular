import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { InviewsService } from 'src/app/modules/admin/talent-acquisition/services/inviews.service';

@Component({
	selector: 'hyr-inviews-jobs-modal',
	templateUrl: './inviews-jobs-modal.component.html',
	styleUrls: ['./inviews-jobs-modal.component.scss'],
})
export class InviewsJobsModalComponent implements OnInit {
	@Input() apiLink = '';
	@Input() formGroup = new FormGroup({});
	language = '';
	country: DynamicInput = {
		key: 'country',
		label: 'man_power_plan.country',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: { exists: true },
	};
	jobTitle: DynamicInput = {
		key: 'jobTitle',
		label: 'man_power_plan.job_title',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: { exists: true },
	};
	city: DynamicInput = {
		key: 'city',
		label: 'man_power_plan.city',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: { exists: true },
	};
	sector: DynamicInput = {
		key: 'sector',
		label: 'man_power_plan.sector',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: { exists: true },
	};
	interviewLanguage: DynamicInput = {
		key: 'interview_language',
		label: 'man_power_plan.interview_languages',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: { exists: true },
	};

	agreeableness: DynamicInput = {
		key: 'agreeableness',
		label: '',
		type: INPUT_BUILDER_TYPES.WILD_SLIDER,
		config: {
			hideTopLabel: true,
		},
	};
	conscientiousness: DynamicInput = {
		key: 'conscientiousness',
		label: '',
		type: INPUT_BUILDER_TYPES.WILD_SLIDER,
		config: {
			hideTopLabel: true,
		},
	};
	extroversion: DynamicInput = {
		key: 'extroversion',
		label: '',
		type: INPUT_BUILDER_TYPES.WILD_SLIDER,
		config: {
			hideTopLabel: true,
		},
	};
	neuroticism: DynamicInput = {
		key: 'nxtroversion',
		label: '',
		type: INPUT_BUILDER_TYPES.WILD_SLIDER,
		config: {
			hideTopLabel: true,
		},
	};
	openness: DynamicInput = {
		key: 'openness',
		label: '',
		type: INPUT_BUILDER_TYPES.WILD_SLIDER,
		config: {
			hideTopLabel: true,
		},
	};

	constructor(
		public translateService: TranslateService,
		public activeModal: NgbActiveModal,
		public inviewsService: InviewsService,
		public currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.language = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.loadCountries();
		this.loadSectors();
		this.loadLanguages();
	}

	loadCountries(): void {
		this.inviewsService.getCountries().subscribe(countries => {
			this.country.options = countries.map(country => {
				return {
					_id: country._id,
					option: country.translations?.[this.language]?.name || country.name,
				};
			});
			this.country = { ...this.country };
		});
	}

	countryChanged(event: { event: { id: string } }): void {
		this.formGroup.controls.city.patchValue(null);
		this.city.options = [];
		if (event.event.id) {
			this.loadCities(event.event.id);
		} else {
			this.city = { ...this.city };
		}
	}

	loadCities(countryId: string): void {
		this.inviewsService.getCities(countryId).subscribe(cities => {
			this.city.options = cities.map(city => {
				return {
					_id: city._id,
					option: city.translations?.[this.language]?.name || city.name,
				};
			});
			this.city = { ...this.city };
		});
	}
	loadSectors(): void {
		this.inviewsService.getSectors().subscribe(sectors => {
			this.sector.options = sectors.map(sector => {
				return {
					_id: sector._id,
					option: sector.translations?.[this.language]?.name || sector.name,
				};
			});
			this.sector = { ...this.sector };
		});
	}
	loadLanguages(): void {
		this.inviewsService.getLanguages().subscribe(languages => {
			this.interviewLanguage.options = languages.map(language => {
				return {
					_id: language._id,
					option: language.translations?.[this.language]?.name || language.name,
				};
			});
			this.interviewLanguage = { ...this.interviewLanguage };
		});
	}

	submit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.activeModal.close();
		}
	}
}
