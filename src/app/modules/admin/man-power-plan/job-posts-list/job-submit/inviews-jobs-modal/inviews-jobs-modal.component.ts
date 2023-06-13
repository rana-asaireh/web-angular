import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { INVIEWS_LEVEL } from '@shared/constants/stages';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { BigFiveMapper, calculationResult } from '@shared/models/inviews.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { calculateCultureFits } from '@shared/utilities/inviews-big-five-calculation';
import { InviewsService } from 'src/app/modules/admin/talent-acquisition/services/inviews.service';

@Component({
	selector: 'hyr-inviews-jobs-modal',
	templateUrl: './inviews-jobs-modal.component.html',
	styleUrls: ['./inviews-jobs-modal.component.scss'],
})
export class InviewsJobsModalComponent implements OnInit {
	@Input() apiLink = '';
	@Input() formGroup = new FormGroup({});
	@Input() formInitialValue!: any;
	language = '';
	country: DynamicInput = {
		key: 'country',
		label: 'man_power_plan.country',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: { exists: true },
	};
	jobTitle: DynamicInput = {
		key: 'title',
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
		key: 'interview_lang',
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
		key: 'neuroticism',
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
	bigFive: BigFiveMapper | undefined;
	calculation!: calculationResult;
	INVIEWS_LEVEL = INVIEWS_LEVEL;

	constructor(
		public translateService: TranslateService,
		public activeModal: NgbActiveModal,
		public inviewsService: InviewsService,
		public currentUserService: CurrentUserService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.language = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.addCultureFitControls();
		this.loadBigFiveMapping();
		this.loadCountries();
		this.loadSectors();
		this.loadLanguages();
		if (this.formInitialValue?.country) {
			this.loadCities(this.formInitialValue.country);
		}
		this.ref.detectChanges();
		this.formGroup.patchValue(this.formInitialValue);
		this.formGroup.enable();
	}

	addCultureFitControls(): void {
		this.formGroup.addControl('attention_for_detail', new FormControl());
		this.formGroup.addControl('competition', new FormControl());
		this.formGroup.addControl('innovation', new FormControl());
		this.formGroup.addControl('outcome_orientation', new FormControl());
		this.formGroup.addControl('stability', new FormControl());
		this.formGroup.addControl('supportiveness', new FormControl());
		this.formGroup.addControl('team_orientation', new FormControl());
	}

	loadCountries(): void {
		this.inviewsService.getCountries().subscribe(countries => {
			this.country.options = countries.map(country => {
				return {
					_id: country._id,
					option: country.translations?.[this.language]?.name || country.name,
				};
			});
			this.country = { ...this.country, answer: [this.formGroup?.value?.country] };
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
			this.city = { ...this.city, answer: [this.formGroup?.value?.city] };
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
			this.sector = { ...this.sector, answer: [this.formGroup?.value?.sector] };
		});
	}
	loadLanguages(): void {
		this.inviewsService.getLanguages().subscribe(languages => {
			this.interviewLanguage.options = languages.map(language => {
				return {
					_id: language.key as string,
					option: language.translations?.[this.language]?.name || language.name,
				};
			});

			this.interviewLanguage = {
				...this.interviewLanguage,
				answer: [this.formGroup?.value?.interview_language],
			};
		});
	}

	get values() {
		return this.formGroup.value;
	}

	loadBigFiveMapping(): void {
		this.inviewsService.getBigFiveMapping().subscribe(data => {
			this.bigFive = data;
			this.calculateCultureFitsOnChange();
		});
	}

	calculateCultureFitsOnChange(): void {
		if (this.bigFive) {
			this.calculation = calculateCultureFits(
				this.values.agreeableness,
				this.values.conscientiousness,
				this.values.neuroticism,
				this.values.extroversion,
				this.values.openness,
				this.bigFive,
			);
		}
	}
	cancel(): void {
		this.formGroup.reset();
		this.formGroup.disable();
		this.activeModal.dismiss();
	}
	submit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.formGroup.patchValue({
				attention_for_detail: this.calculation.attention_for_detail,
				competition: this.calculation.competition,
				innovation: this.calculation.innovation,
				outcome_orientation: this.calculation.outcome_orientation,
				stability: this.calculation.stability,
				supportiveness: this.calculation.supportiveness,
				team_orientation: this.calculation.team_orientation,
			});
			this.activeModal.close();
		}
	}
}
